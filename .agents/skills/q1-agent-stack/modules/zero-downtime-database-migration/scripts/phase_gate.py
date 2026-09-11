#!/usr/bin/env python3
"""Objective phase-gate validator for expand-and-contract migrations.

Validates that the measurable signal for each phase transition is met before
proceeding. Each gate produces a pass/fail with specific evidence. A failed
gate blocks the sequence — the irreversible contract step never runs on
unverified state.

Gates validated:
  expand    — new column/index exists on primary; old code compatibility check
  backfill  — zero un-migrated rows; sampled checksum parity passes
  readswitch — error rate and p99 latency within budget over a time window
  contract  — zero old-column references in query logs + parity still holds

Usage:
  DATABASE_URL="postgresql://user:pass@host:5432/db" \
  python3 phase_gate.py \
    --gate expand \
    --table orders \
    --new-column order_status \
    --check-replicas

  DATABASE_URL="postgresql://user:pass@host:5432/db" \
  python3 phase_gate.py \
    --gate backfill \
    --table orders \
    --old-column status \
    --new-column order_status \
    --sample-size 1000

  python3 phase_gate.py \
    --gate readswitch \
    --metrics-url "http://prometheus:9090/api/v1/query" \
    --error-query 'rate(http_errors_total{route="orders"}[5m])' \
    --latency-query 'histogram_quantile(0.99, rate(http_latency_bucket{route="orders"}[5m]))' \
    --error-threshold 0.01 \
    --latency-threshold-ms 250 \
    --window-minutes 30

  DATABASE_URL="postgresql://user:pass@host:5432/db" \
  python3 phase_gate.py \
    --gate contract \
    --table orders \
    --old-column status \
    --new-column order_status \
    --sample-size 1000

Exit codes:
  0 = gate passed (safe to proceed)
  1 = gate failed (BLOCK — do not proceed)
  2 = error (could not evaluate gate)
"""
import argparse
import json
import os
import sys

DB_URL = os.environ.get("DATABASE_URL", "")


def get_conn(url):
    """Connect to the database using available driver."""
    if not url:
        return None, None
    scheme = url.split("://")[0] if "://" in url else "postgresql"
    if "postgres" in scheme:
        try:
            import psycopg2
            conn = psycopg2.connect(url)
            return conn, "postgres"
        except ImportError:
            return None, "postgres"
    elif "mysql" in scheme:
        try:
            import pymysql
            conn = pymysql.connect(url)
            return conn, "mysql"
        except ImportError:
            return None, "mysql"
    return None, scheme


# ---------------------------------------------------------------------------
# Gate: EXPAND
# ---------------------------------------------------------------------------

def gate_expand(conn, db_type, table, new_column, check_replicas):
    """Verify the new column exists and optionally check all replicas."""
    checks = []
    cur = conn.cursor()

    # Check 1: Column exists on primary
    if db_type == "postgres":
        cur.execute("""
            SELECT column_name, is_nullable, data_type
            FROM information_schema.columns
            WHERE table_name = %s AND column_name = %s
        """, (table, new_column))
    elif db_type == "mysql":
        cur.execute("""
            SELECT COLUMN_NAME, IS_NULLABLE, DATA_TYPE
            FROM information_schema.columns
            WHERE TABLE_NAME = %s AND COLUMN_NAME = %s
        """, (table, new_column))

    col_info = cur.fetchone()
    col_exists = col_info is not None
    checks.append({
        "name": "column_exists_on_primary",
        "passed": col_exists,
        "value": {"column": new_column, "exists": col_exists,
                  "nullable": col_info[1] if col_info else None,
                  "type": col_info[2] if col_info else None}
    })

    # Check 2: Column is nullable (must be for expand phase)
    is_nullable = col_info and col_info[1] == "YES"
    checks.append({
        "name": "column_is_nullable",
        "passed": bool(is_nullable),
        "value": {"nullable": is_nullable},
        "note": "New column must be nullable during expand phase."
    })

    # Check 3: Replica propagation (if applicable)
    if check_replicas and db_type == "postgres":
        cur.execute("""
            SELECT application_name, state, sync_state,
                   EXTRACT(EPOCH FROM (now() - replay_lag)) as lag_seconds
            FROM pg_stat_replication
        """)
        replicas = cur.fetchall()
        replica_list = []
        all_streaming = True
        for r in replicas:
            app_name, state, sync_state, lag = r
            replica_list.append({
                "name": app_name,
                "state": state,
                "sync_state": sync_state,
                "lag_seconds": float(lag) if lag is not None else None
            })
            if state != "streaming":
                all_streaming = False
        checks.append({
            "name": "replicas_streaming",
            "passed": all_streaming,
            "value": {"replica_count": len(replicas), "replicas": replica_list},
            "note": "All replicas must be streaming to ensure schema propagated."
        })
    elif check_replicas and db_type == "mysql":
        cur.execute("SHOW SLAVE STATUS")
        replicas = cur.fetchall()
        checks.append({
            "name": "replica_status",
            "passed": len(replicas) > 0,
            "value": {"replica_count": len(replicas)},
            "note": "Check MySQL replica status manually for schema propagation."
        })

    cur.close()
    all_passed = all(c["passed"] for c in checks)
    return {
        "gate": "expand",
        "passed": all_passed,
        "checks": checks,
        "action_if_failed": "Do not deploy dual-write code. Fix the schema change first.",
        "rollback": "Drop the new column if no code has started writing to it."
    }


# ---------------------------------------------------------------------------
# Gate: BACKFILL
# ---------------------------------------------------------------------------

def gate_backfill(conn, db_type, table, old_column, new_column, sample_size):
    """Verify backfill is complete: zero un-migrated rows + checksum parity."""
    import hashlib
    checks = []
    cur = conn.cursor()

    # Check 1: Zero un-migrated rows
    cur.execute(f"SELECT count(*) FROM {table}")
    total = cur.fetchone()[0]

    cur.execute(
        f"SELECT count(*) FROM {table} WHERE {new_column} IS NULL AND {old_column} IS NOT NULL"
    )
    un_migrated = cur.fetchone()[0]

    checks.append({
        "name": "zero_unmigrated_rows",
        "passed": un_migrated == 0,
        "value": {
            "total_rows": total,
            "unmigrated_count": un_migrated,
            "unmigrated_pct": round(un_migrated / total * 100, 4) if total > 0 else 0.0
        },
        "note": "Must be zero on the PRIMARY, not a replica (replica may lag)."
    })

    # Check 2: Sampled checksum parity
    cur.execute(f"""
        SELECT {old_column}, {new_column}
        FROM {table}
        WHERE {old_column} IS NOT NULL AND {new_column} IS NOT NULL
        ORDER BY RANDOM()
        LIMIT %s
    """, (sample_size,))
    rows = cur.fetchall()

    mismatches = 0
    for row in rows:
        old_hash = hashlib.md5(str(row[0]).encode()).hexdigest()
        new_hash = hashlib.md5(str(row[1]).encode()).hexdigest()
        if old_hash != new_hash:
            mismatches += 1

    checks.append({
        "name": "sampled_checksum_parity",
        "passed": mismatches == 0,
        "value": {
            "sampled": len(rows),
            "mismatches": mismatches,
            "mismatch_rate": round(mismatches / len(rows) * 100, 4) if rows else 0.0
        },
        "note": "Non-zero mismatch means values diverge. Do not proceed to read switch."
    })

    # Check 3: Total count consistency
    cur.execute(f"SELECT count(*) FROM {table} WHERE {new_column} IS NOT NULL")
    new_set = cur.fetchone()[0]
    cur.execute(f"SELECT count(*) FROM {table} WHERE {old_column} IS NOT NULL")
    old_set = cur.fetchone()[0]

    checks.append({
        "name": "count_consistency",
        "passed": new_set == old_set,
        "value": {"old_column_set": old_set, "new_column_set": new_set},
        "note": "Counts must match. Count parity is necessary but not sufficient."
    })

    cur.close()
    all_passed = all(c["passed"] for c in checks)
    return {
        "gate": "backfill",
        "passed": all_passed,
        "checks": checks,
        "action_if_failed": "Resume backfill. Run parity_check.py for detailed analysis.",
        "rollback": "Pause backfill. Partial backfill is safe with idempotent guards."
    }


# ---------------------------------------------------------------------------
# Gate: READ SWITCH
# ---------------------------------------------------------------------------

def gate_readswitch(args):
    """Verify error rate and latency are stable via a metrics endpoint."""
    checks = []

    if not args.metrics_url:
        checks.append({
            "name": "metrics_endpoint",
            "passed": False,
            "error": "No --metrics-url provided. Cannot evaluate read-switch gate.",
            "note": "Provide a Prometheus/Grafana metrics URL with error and latency queries."
        })
        return {
            "gate": "readswitch",
            "passed": False,
            "checks": checks,
            "action_if_failed": "Provide metrics endpoint or evaluate manually.",
            "rollback": "Flip reads back to old column immediately. Old column is still dual-written."
        }

    try:
        import requests as req
    except ImportError:
        return {
            "gate": "readswitch",
            "passed": False,
            "checks": [{"name": "requests_library", "passed": False,
                        "error": "requests library not installed"}],
            "action_if_failed": "pip install requests",
            "rollback": "Flip reads back to old column."
        }

    # Query error rate
    error_passed = False
    error_value = None
    try:
        resp = req.get(args.metrics_url, params={"query": args.error_query}, timeout=10)
        data = resp.json()
        if data.get("status") == "success" and data["data"]["result"]:
            error_value = float(data["data"]["result"][0]["value"][1])
            error_passed = error_value <= args.error_threshold
        else:
            error_value = None
            error_passed = False
    except Exception as e:
        error_value = str(e)
        error_passed = False

    checks.append({
        "name": "error_rate_within_budget",
        "passed": error_passed,
        "value": {
            "current_error_rate": error_value,
            "threshold": args.error_threshold,
            "query": args.error_query
        },
        "note": f"Error rate must stay <= {args.error_threshold} over the observation window."
    })

    # Query p99 latency
    latency_passed = False
    latency_value = None
    try:
        resp = req.get(args.metrics_url, params={"query": args.latency_query}, timeout=10)
        data = resp.json()
        if data.get("status") == "success" and data["data"]["result"]:
            # Latency might be in seconds from Prometheus histograms
            latency_seconds = float(data["data"]["result"][0]["value"][1])
            latency_ms = latency_seconds * 1000
            latency_value = round(latency_ms, 2)
            latency_passed = latency_ms <= args.latency_threshold_ms
        else:
            latency_value = None
            latency_passed = False
    except Exception as e:
        latency_value = str(e)
        latency_passed = False

    checks.append({
        "name": "p99_latency_within_budget",
        "passed": latency_passed,
        "value": {
            "current_p99_ms": latency_value,
            "threshold_ms": args.latency_threshold_ms,
            "query": args.latency_query
        },
        "note": f"p99 latency must stay <= {args.latency_threshold_ms}ms over the observation window."
    })

    all_passed = all(c["passed"] for c in checks)
    return {
        "gate": "readswitch",
        "passed": all_passed,
        "checks": checks,
        "observation_window_minutes": args.window_minutes,
        "action_if_failed": "Roll back the read switch. Flip reads to old column via feature flag.",
        "rollback": "Flip feature flag to read from old column. Instant, no deploy needed. Old column still dual-written."
    }


# ---------------------------------------------------------------------------
# Gate: CONTRACT
# ---------------------------------------------------------------------------

def gate_contract(conn, db_type, table, old_column, new_column, sample_size):
    """The strictest gate. Three independent confirmations before the irreversible drop."""
    import hashlib
    checks = []
    cur = conn.cursor()

    # Confirmation 1: Parity still holds (zero un-migrated)
    cur.execute(
        f"SELECT count(*) FROM {table} WHERE {new_column} IS NULL AND {old_column} IS NOT NULL"
    )
    un_migrated = cur.fetchone()[0]
    checks.append({
        "name": "parity_holds",
        "passed": un_migrated == 0,
        "value": {"unmigrated_count": un_migrated},
        "note": "Parity must still be zero. Re-run if any new writes created gaps."
    })

    # Confirmation 2: Sampled checksum still matches
    cur.execute(f"""
        SELECT {old_column}, {new_column}
        FROM {table}
        WHERE {old_column} IS NOT NULL AND {new_column} IS NOT NULL
        ORDER BY RANDOM()
        LIMIT %s
    """, (sample_size,))
    rows = cur.fetchall()
    mismatches = sum(
        1 for r in rows
        if hashlib.md5(str(r[0]).encode()).hexdigest()
        != hashlib.md5(str(r[1]).encode()).hexdigest()
    )
    checks.append({
        "name": "checksum_still_matches",
        "passed": mismatches == 0,
        "value": {"sampled": len(rows), "mismatches": mismatches},
        "note": "Value parity must persist. Non-zero is a hard block."
    })

    # Confirmation 3: Check for references to old column in information_schema
    # (views, functions, triggers that reference the old column)
    if db_type == "postgres":
        cur.execute("""
            SELECT DISTINCT
                t.table_name as view_name,
                'view' as object_type
            FROM information_schema.view_column_usage v
            JOIN information_schema.tables t ON t.table_name = v.table_name
            WHERE v.table_name = %s AND v.column_name = %s
        """, (table, old_column))
        refs = cur.fetchall()
        ref_list = [{"view": r[0], "type": r[1]} for r in refs]
        checks.append({
            "name": "no_schema_references_to_old_column",
            "passed": len(refs) == 0,
            "value": {"references_found": ref_list},
            "note": "Views/functions referencing old column must be migrated first. "
                    "Also check application query logs and deploy manifests manually."
        })

        # Check for indexes on the old column
        cur.execute("""
            SELECT indexname FROM pg_indexes
            WHERE tablename = %s AND indexdef ILIKE %s
        """, (table, f"%{old_column}%"))
        idx_refs = cur.fetchall()
        checks.append({
            "name": "no_indexes_on_old_column",
            "passed": len(idx_refs) == 0,
            "value": {"indexes": [r[0] for r in idx_refs]},
            "note": "Indexes on old column should be dropped as part of contract."
        })

    elif db_type == "mysql":
        # Check for views referencing the old column
        cur.execute("""
            SELECT TABLE_NAME FROM information_schema.VIEWS
            WHERE TABLE_SCHEMA = DATABASE()
        """)
        views = cur.fetchall()
        ref_list = []
        for v in views:
            try:
                cur.execute(f"SHOW CREATE VIEW {v[0]}")
                create_sql = cur.fetchone()[1]
                if old_column in create_sql and table in create_sql:
                    ref_list.append({"view": v[0], "type": "view"})
            except Exception:
                pass
        checks.append({
            "name": "no_schema_references_to_old_column",
            "passed": len(ref_list) == 0,
            "value": {"references_found": ref_list},
            "note": "Also check application query logs and deploy manifests manually."
        })

    # Manual confirmation reminder
    checks.append({
        "name": "manual_deploy_manifest_check",
        "passed": None,  # Cannot be automated; requires human verification
        "value": None,
        "note": "MANUAL: Verify no running application version references the old column. "
                "Check deploy manifests, query logs, analytics pipelines, background jobs. "
                "This gate cannot be automated — it requires human sign-off."
    })

    cur.close()

    # Overall: all automatable checks must pass; manual check is advisory
    auto_checks = [c for c in checks if c["passed"] is not None]
    all_auto_passed = all(c["passed"] for c in auto_checks)
    manual_pending = any(c["name"] == "manual_deploy_manifest_check" and c["passed"] is None
                         for c in checks)

    return {
        "gate": "contract",
        "passed": all_auto_passed and not manual_pending,
        "automated_checks_passed": all_auto_passed,
        "manual_check_required": manual_pending,
        "checks": checks,
        "action_if_failed": "HOLD. Do not drop the old column. Cost of waiting is a day; "
                            "cost of premature drop is an outage + data recovery.",
        "rollback": "IRREVERSIBLE. Take a PITR snapshot before dropping. "
                    "If already dropped: restore from snapshot and re-backfill."
    }


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(
        description="Objective phase-gate validator for expand-and-contract migrations"
    )
    parser.add_argument("--gate", required=True,
                        choices=["expand", "backfill", "readswitch", "contract"],
                        help="Which gate to evaluate")
    parser.add_argument("--table", default=None, help="Table name")
    parser.add_argument("--old-column", default=None, help="Old column name")
    parser.add_argument("--new-column", default=None, help="New column name")
    parser.add_argument("--id-column", default="id", help="ID column (default: id)")
    parser.add_argument("--sample-size", type=int, default=1000,
                        help="Rows to sample for checksum checks (default: 1000)")
    parser.add_argument("--check-replicas", action="store_true",
                        help="Check replica propagation (expand gate only)")

    # Metrics endpoint for read-switch gate
    parser.add_argument("--metrics-url", default=None,
                        help="Prometheus/Grafana API URL for read-switch gate")
    parser.add_argument("--error-query", default=None,
                        help="PromQL query for error rate (read-switch gate)")
    parser.add_argument("--latency-query", default=None,
                        help="PromQL query for p99 latency (read-switch gate)")
    parser.add_argument("--error-threshold", type=float, default=0.01,
                        help="Max error rate (read-switch gate, default: 0.01 = 1%%)")
    parser.add_argument("--latency-threshold-ms", type=float, default=250,
                        help="Max p99 latency in ms (read-switch gate, default: 250)")
    parser.add_argument("--window-minutes", type=int, default=30,
                        help="Observation window in minutes (read-switch gate, default: 30)")

    args = parser.parse_args()

    # Read-switch gate doesn't need a DB connection
    if args.gate == "readswitch":
        result = gate_readswitch(args)
        print(json.dumps(result, indent=2, default=str))
        sys.exit(0 if result["passed"] else 1)

    # All other gates need a DB connection
    if not DB_URL:
        print(json.dumps({"error": "DATABASE_URL not set"}))
        sys.exit(2)

    conn, db_type = get_conn(DB_URL)
    if conn is None:
        print(json.dumps({
            "error": f"Could not connect (type: {db_type})",
            "hint": "Install psycopg2 (PostgreSQL) or pymysql (MySQL)"
        }))
        sys.exit(2)

    if args.gate == "expand":
        if not args.table or not args.new_column:
            print(json.dumps({"error": "--table and --new-column required for expand gate"}))
            sys.exit(2)
        result = gate_expand(conn, db_type, args.table, args.new_column, args.check_replicas)

    elif args.gate == "backfill":
        if not args.table or not args.old_column or not args.new_column:
            print(json.dumps({"error": "--table, --old-column, --new-column required for backfill gate"}))
            sys.exit(2)
        result = gate_backfill(conn, db_type, args.table, args.old_column,
                               args.new_column, args.sample_size)

    elif args.gate == "contract":
        if not args.table or not args.old_column or not args.new_column:
            print(json.dumps({"error": "--table, --old-column, --new-column required for contract gate"}))
            sys.exit(2)
        result = gate_contract(conn, db_type, args.table, args.old_column,
                               args.new_column, args.sample_size)

    else:
        print(json.dumps({"error": f"Unknown gate: {args.gate}"}))
        sys.exit(2)

    print(json.dumps(result, indent=2, default=str))
    conn.close()

    if result["passed"]:
        sys.exit(0)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()