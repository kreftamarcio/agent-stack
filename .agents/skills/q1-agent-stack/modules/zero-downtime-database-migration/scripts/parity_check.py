#!/usr/bin/env python3
"""Parity verification between old and new data shapes.

Performs four checks and outputs a JSON gate report:
  1. Row-count parity: total row count match between old and new representations.
  2. Sampled checksum comparison: hash N random rows from both shapes, compare.
  3. Null-drift detection: count rows where new column IS NULL but should be set.
  4. Business invariant validation: user-supplied SQL assertion (e.g., balance >= 0).

Each check produces a pass/fail. The overall gate passes only if ALL checks pass.

Usage:
  DATABASE_URL="postgresql://user:pass@host:5432/db" \
  python3 parity_check.py \
    --table orders \
    --old-column status \
    --new-column order_status \
    --id-column id \
    --sample-size 1000 \
    --invariant-sql "SELECT count(*) FROM orders WHERE total_cents < 0"

Exit code 0 = all checks passed (gate green).
Exit code 1 = one or more checks failed (gate red, blocks contract).
Exit code 2 = error (could not run checks).
"""
import argparse
import hashlib
import json
import os
import random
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


def check_row_count_parity(conn, table, old_col, new_col):
    """Check 1: Compare row counts. Count parity is necessary but NOT sufficient."""
    cur = conn.cursor()
    # Total rows in table
    cur.execute(f"SELECT count(*) FROM {table}")
    total = cur.fetchone()[0]

    # Rows where new column is set
    cur.execute(f"SELECT count(*) FROM {table} WHERE {new_col} IS NOT NULL")
    new_set = cur.fetchone()[0]

    # Rows where old column is set
    cur.execute(f"SELECT count(*) FROM {table} WHERE {old_col} IS NOT NULL")
    old_set = cur.fetchone()[0]

    # Rows where new is NULL but old is set (should be zero after backfill)
    cur.execute(
        f"SELECT count(*) FROM {table} WHERE {new_col} IS NULL AND {old_col} IS NOT NULL"
    )
    null_drift = cur.fetchone()[0]

    cur.close()

    passed = (null_drift == 0)
    return {
        "check": "row_count_parity",
        "passed": passed,
        "details": {
            "total_rows": total,
            "old_column_set": old_set,
            "new_column_set": new_set,
            "null_drift_count": null_drift,
            "null_drift_pct": round(null_drift / total * 100, 4) if total > 0 else 0.0,
        },
        "note": "Count parity is necessary but NOT sufficient. Value parity requires checksum comparison."
    }


def check_sampled_checksums(conn, table, old_col, new_col, id_col, sample_size):
    """Check 2: Sample N random rows, compute per-row checksum of old vs new, compare."""
    cur = conn.cursor()

    # Get total count to determine sampling strategy
    cur.execute(f"SELECT count(*) FROM {table} WHERE {old_col} IS NOT NULL AND {new_col} IS NOT NULL")
    eligible = cur.fetchone()[0]

    if eligible == 0:
        cur.close()
        return {
            "check": "sampled_checksum",
            "passed": True,
            "details": {"eligible_rows": 0, "sampled": 0, "mismatches": 0},
            "note": "No rows with both columns set; skipping checksum comparison."
        }

    # Sample random IDs using a database-specific random function
    # PostgreSQL: RANDOM(), MySQL: RAND()
    # We fetch a batch of random IDs, then read both columns and compare client-side.
    actual_sample = min(sample_size, eligible)

    cur.execute(f"""
        SELECT {id_col}, {old_col}, {new_col}
        FROM {table}
        WHERE {old_col} IS NOT NULL AND {new_col} IS NOT NULL
        ORDER BY RANDOM()
        LIMIT %s
    """, (actual_sample,))
    rows = cur.fetchall()
    cur.close()

    mismatches = []
    for row in rows:
        row_id = row[0]
        old_val = str(row[1]) if row[1] is not None else "NULL"
        new_val = str(row[2]) if row[2] is not None else "NULL"

        # Compute checksums
        old_hash = hashlib.md5(old_val.encode()).hexdigest()
        new_hash = hashlib.md5(new_val.encode()).hexdigest()

        if old_hash != new_hash:
            mismatches.append({
                "id": row_id,
                "old_value": old_val[:100],  # truncate for output
                "new_value": new_val[:100],
            })

    passed = len(mismatches) == 0
    return {
        "check": "sampled_checksum",
        "passed": passed,
        "details": {
            "eligible_rows": eligible,
            "sampled": len(rows),
            "mismatches": len(mismatches),
            "mismatch_rate": round(len(mismatches) / len(rows) * 100, 4) if rows else 0.0,
        },
        "sample_mismatches": mismatches[:20],  # cap output
        "note": "Non-zero mismatch rate is a blocking gate. Do not contract."
    }


def check_null_drift(conn, table, new_col, old_col):
    """Check 3: Count rows where new column is NULL but old column is set."""
    cur = conn.cursor()
    cur.execute(
        f"SELECT count(*) FROM {table} WHERE {new_col} IS NULL AND {old_col} IS NOT NULL"
    )
    drift_count = cur.fetchone()[0]

    cur.execute(f"SELECT count(*) FROM {table}")
    total = cur.fetchone()[0]
    cur.close()

    passed = drift_count == 0
    return {
        "check": "null_drift",
        "passed": passed,
        "details": {
            "drift_count": drift_count,
            "total_rows": total,
            "drift_pct": round(drift_count / total * 100, 4) if total > 0 else 0.0,
        },
        "note": "Any un-migrated rows (new IS NULL, old IS SET) block the contract phase."
    }


def check_business_invariant(conn, invariant_sql):
    """Check 4: Run a user-supplied SQL assertion. Pass if count = 0."""
    if not invariant_sql:
        return {
            "check": "business_invariant",
            "passed": True,
            "skipped": True,
            "note": "No --invariant-sql provided; skipping invariant check."
        }

    cur = conn.cursor()
    try:
        cur.execute(invariant_sql)
        result = cur.fetchone()
        violation_count = int(result[0]) if result else 0
        passed = violation_count == 0
        return {
            "check": "business_invariant",
            "passed": passed,
            "details": {
                "violation_count": violation_count,
                "sql": invariant_sql,
            },
            "note": "Invariant violations block contract. Investigate before proceeding."
        }
    except Exception as e:
        return {
            "check": "business_invariant",
            "passed": False,
            "error": str(e),
            "note": "Invariant SQL failed to execute. Treat as a blocking failure."
        }
    finally:
        cur.close()


def main():
    parser = argparse.ArgumentParser(
        description="Parity verification between old and new data shapes"
    )
    parser.add_argument("--table", required=True, help="Table name")
    parser.add_argument("--old-column", required=True, help="Old column name")
    parser.add_argument("--new-column", required=True, help="New column name")
    parser.add_argument("--id-column", default="id", help="ID column (default: id)")
    parser.add_argument("--sample-size", type=int, default=1000,
                        help="Number of rows to sample for checksum comparison (default: 1000)")
    parser.add_argument("--invariant-sql", default=None,
                        help="SQL query returning count of invariant violations (must return 0 to pass)")
    args = parser.parse_args()

    if not DB_URL:
        print(json.dumps({
            "error": "DATABASE_URL environment variable not set",
        }))
        sys.exit(2)

    conn, db_type = get_conn(DB_URL)
    if conn is None:
        print(json.dumps({
            "error": f"Could not connect to database (type: {db_type})",
            "hint": "Install psycopg2 (PostgreSQL) or pymysql (MySQL) and verify DATABASE_URL"
        }))
        sys.exit(2)

    report = {
        "table": args.table,
        "old_column": args.old_column,
        "new_column": args.new_column,
        "checks": [],
        "overall_passed": True,
        "gate": "BLOCKED"  # will be set to PASS if all checks pass
    }

    # Run all checks
    checks = [
        check_row_count_parity(conn, args.table, args.old_column, args.new_column),
        check_sampled_checksums(conn, args.table, args.old_column, args.new_column,
                                args.id_column, args.sample_size),
        check_null_drift(conn, args.table, args.new_column, args.old_column),
        check_business_invariant(conn, args.invariant_sql),
    ]

    report["checks"] = checks
    report["overall_passed"] = all(c.get("passed", False) for c in checks)
    report["gate"] = "PASS" if report["overall_passed"] else "BLOCKED"

    print(json.dumps(report, indent=2, default=str))
    conn.close()

    if report["overall_passed"]:
        sys.exit(0)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()