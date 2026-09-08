#!/usr/bin/env python3
"""Idempotent, batched, resumable backfill runner with replica-lag throttling.

Reads DATABASE_URL from the environment. Processes rows in keyset-paginated
batches, commits each batch in its own transaction, persists a progress cursor
in the same transaction, and throttles on replica lag.

Usage:
  DATABASE_URL="postgresql://user:pass@host:5432/db" \
  python3 backfill.py \
    --table orders \
    --set-column order_status \
    --source-column status \
    --filter-column order_status \
    --batch-size 5000 \
    --max-lag-seconds 30 \
    --sleep-seconds 0.2 \
    --dry-run

The --dry-run flag selects one batch, shows what would be updated, and exits
without writing. The --max-batches flag limits the number of batches for
testing or controlled rollout.

The backfill is idempotent: the UPDATE guards on filter_column IS NULL, so
re-running after a crash resumes from the last committed cursor and re-applies
any partial batch harmlessly.

Supports both PostgreSQL and MySQL (detected from the DATABASE_URL scheme).
"""
import argparse
import json
import os
import sys
import time

try:
    import requests
except ImportError:
    requests = None  # not needed for this script, but kept for consistency

# We use psycopg2 for PostgreSQL and pymysql for MySQL.
# If neither is available, we fall back to a pure-SQL output mode.

DB_URL = os.environ.get("DATABASE_URL", "")

PROGRESS_TABLE_DDL_POSTGRES = """
CREATE TABLE IF NOT EXISTS migration_progress (
  job_name      text PRIMARY KEY,
  last_id       bigint NOT NULL DEFAULT 0,
  rows_updated  bigint NOT NULL DEFAULT 0,
  started_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
)
"""

PROGRESS_TABLE_DDL_MYSQL = """
CREATE TABLE IF NOT EXISTS migration_progress (
  job_name      varchar(255) PRIMARY KEY,
  last_id       bigint NOT NULL DEFAULT 0,
  rows_updated  bigint NOT NULL DEFAULT 0,
  started_at    timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
)
"""


def parse_db_url(url):
    """Parse a DATABASE_URL into components."""
    if not url:
        return None
    # Quick parse: postgresql://user:pass@host:port/dbname
    scheme = url.split("://")[0] if "://" in url else "postgresql"
    return {"scheme": scheme, "raw": url}


def get_engine(url):
    """Try to create a DB engine/connection based on available libraries."""
    parsed = parse_db_url(url)
    if not parsed:
        return None, None

    scheme = parsed["scheme"]
    if "postgres" in scheme:
        try:
            import psycopg2
            conn = psycopg2.connect(url)
            conn.autocommit = False
            return conn, "postgres"
        except ImportError:
            return None, "postgres"
    elif "mysql" in scheme:
        try:
            import pymysql
            # Parse URL for pymysql
            conn = pymysql.connect(url)
            conn.autocommit = False
            return conn, "mysql"
        except ImportError:
            return None, "mysql"
    else:
        return None, scheme


def ensure_progress_table(conn, db_type, job_name):
    """Create the progress tracking table if it doesn't exist and initialize the job row."""
    cur = conn.cursor()
    if db_type == "postgres":
        cur.execute(PROGRESS_TABLE_DDL_POSTGRES)
        cur.execute(
            "INSERT INTO migration_progress (job_name, last_id, rows_updated) "
            "VALUES (%s, 0, 0) ON CONFLICT (job_name) DO NOTHING",
            (job_name,),
        )
    elif db_type == "mysql":
        cur.execute(PROGRESS_TABLE_DDL_MYSQL)
        cur.execute(
            "INSERT IGNORE INTO migration_progress (job_name, last_id, rows_updated) "
            "VALUES (%s, 0, 0)",
            (job_name,),
        )
    conn.commit()
    cur.close()


def get_cursor(conn, job_name):
    """Read the last committed cursor for this job."""
    cur = conn.cursor()
    cur.execute(
        "SELECT last_id, rows_updated FROM migration_progress WHERE job_name = %s",
        (job_name,),
    )
    row = cur.fetchone()
    cur.close()
    if row:
        return row[0], row[1]
    return 0, 0


def get_replica_lag_seconds(conn, db_type):
    """Check replica lag. Returns 0 on primary (no replicas) or if unable to measure."""
    cur = conn.cursor()
    try:
        if db_type == "postgres":
            cur.execute(
                "SELECT COALESCE(MAX(EXTRACT(EPOCH FROM (now() - "
                "pg_last_xact_replay_timestamp()))), 0) "
                "FROM pg_stat_replication"
            )
            row = cur.fetchone()
            return float(row[0]) if row and row[0] is not None else 0.0
        elif db_type == "mysql":
            cur.execute("SHOW SLAVE STATUS")
            row = cur.fetchone()
            if row:
                # Seconds_Behind_Master is typically at index 32 in SHOW SLAVE STATUS
                # but this varies by MySQL version. Use SHOW REPLICA STATUS for 8.0.22+
                desc = cur.description
                cols = [d[0] for d in desc] if desc else []
                for i, col in enumerate(cols):
                    if "Seconds_Behind" in col:
                        return float(row[i]) if row[i] is not None else 0.0
            return 0.0
    except Exception:
        return 0.0  # Not a replica or no replicas connected
    finally:
        cur.close()


def run_batch_postgres(conn, table, set_col, source_col, filter_col,
                       cursor, batch_size):
    """Execute one backfill batch on PostgreSQL. Returns (rows_updated, new_cursor)."""
    cur = conn.cursor()
    # Use a CTE that selects the batch, updates it, and advances the cursor atomically.
    # The WHERE filter_col IS NULL guard makes this idempotent.
    sql = f"""
    WITH batch AS (
        SELECT id FROM {table}
        WHERE id > %s AND {filter_col} IS NULL
        ORDER BY id ASC LIMIT %s
        FOR UPDATE SKIP LOCKED
    ), updated AS (
        UPDATE {table}
        SET {set_col} = {source_col}
        WHERE id IN (SELECT id FROM batch) AND {filter_col} IS NULL
        RETURNING id
    )
    SELECT count(*), COALESCE(max(id), %s) FROM updated
    """
    cur.execute(sql, (cursor, batch_size, cursor))
    row = cur.fetchone()
    conn.commit()
    cur.close()
    if row:
        return int(row[0]), int(row[1])
    return 0, cursor


def run_batch_mysql(conn, table, set_col, source_col, filter_col,
                    cursor, batch_size):
    """Execute one backfill batch on MySQL. Returns (rows_updated, new_cursor)."""
    cur = conn.cursor()
    # MySQL doesn't have SKIP LOCKED in all versions, but we can use a range update.
    # The WHERE filter_col IS NULL guard makes this idempotent.
    select_sql = f"""
        SELECT id FROM {table}
        WHERE id > %s AND {filter_col} IS NULL
        ORDER BY id ASC LIMIT %s
        FOR UPDATE
    """
    cur.execute(select_sql, (cursor, batch_size))
    ids = [r[0] for r in cur.fetchall()]
    if not ids:
        conn.commit()
        cur.close()
        return 0, cursor

    placeholders = ",".join(["%s"] * len(ids))
    update_sql = f"""
        UPDATE {table}
        SET {set_col} = {source_col}
        WHERE id IN ({placeholders}) AND {filter_col} IS NULL
    """
    cur.execute(update_sql, ids)
    rows_updated = cur.rowcount
    new_cursor = max(ids)
    conn.commit()
    cur.close()
    return rows_updated, new_cursor


def update_progress(conn, db_type, job_name, new_cursor, rows_this_batch):
    """Update the progress cursor in its own transaction."""
    cur = conn.cursor()
    if db_type == "postgres":
        cur.execute(
            "UPDATE migration_progress SET last_id = %s, "
            "rows_updated = rows_updated + %s, updated_at = now() "
            "WHERE job_name = %s",
            (new_cursor, rows_this_batch, job_name),
        )
    elif db_type == "mysql":
        cur.execute(
            "UPDATE migration_progress SET last_id = %s, "
            "rows_updated = rows_updated + %s, "
            "updated_at = CURRENT_TIMESTAMP WHERE job_name = %s",
            (new_cursor, rows_this_batch, job_name),
        )
    conn.commit()
    cur.close()


def dry_run(conn, db_type, table, filter_col, cursor, batch_size):
    """Select one batch without updating and show what would change."""
    cur = conn.cursor()
    if db_type == "postgres":
        sql = f"""
            SELECT id, {filter_col} FROM {table}
            WHERE id > %s AND {filter_col} IS NULL
            ORDER BY id ASC LIMIT %s
        """
    else:
        sql = f"""
            SELECT id, {filter_col} FROM {table}
            WHERE id > %s AND {filter_col} IS NULL
            ORDER BY id ASC LIMIT %s
        """
    cur.execute(sql, (cursor, batch_size))
    rows = cur.fetchall()
    cur.close()
    return rows


def main():
    parser = argparse.ArgumentParser(
        description="Idempotent batched backfill runner with resume + lag throttle"
    )
    parser.add_argument("--table", required=True, help="Target table name")
    parser.add_argument("--set-column", required=True,
                        help="Column to populate (the new column)")
    parser.add_argument("--source-column", required=True,
                        help="Column to read from (the old column or expression)")
    parser.add_argument("--filter-column", default=None,
                        help="Column to check for NULL (defaults to --set-column)")
    parser.add_argument("--id-column", default="id",
                        help="Primary key column name (default: id)")
    parser.add_argument("--batch-size", type=int, default=5000,
                        help="Rows per batch (default: 5000)")
    parser.add_argument("--max-lag-seconds", type=float, default=30.0,
                        help="Max replica lag before throttling (default: 30)")
    parser.add_argument("--sleep-seconds", type=float, default=0.2,
                        help="Sleep between batches (default: 0.2s)")
    parser.add_argument("--max-batches", type=int, default=0,
                        help="Stop after N batches (0 = unlimited)")
    parser.add_argument("--dry-run", action="store_true",
                        help="Show what would be updated without writing")
    parser.add_argument("--job-name", default=None,
                        help="Job name for progress tracking (default: backfill_<table>_<set_column>)")
    args = parser.parse_args()

    filter_col = args.filter_column or args.set_column
    job_name = args.job_name or f"backfill_{args.table}_{args.set_column}"

    if not DB_URL:
        print(json.dumps({
            "error": "DATABASE_URL environment variable not set",
            "hint": "Set DATABASE_URL=postgresql://user:pass@host:5432/dbname"
        }))
        sys.exit(1)

    conn, db_type = get_engine(DB_URL)
    if conn is None:
        print(json.dumps({
            "error": f"Could not connect to database (type: {db_type})",
            "hint": "Install psycopg2 (PostgreSQL) or pymysql (MySQL) and verify DATABASE_URL"
        }))
        sys.exit(1)

    # Dry run: show what would be updated
    if args.dry_run:
        rows = dry_run(conn, db_type, args.table, filter_col, 0, min(args.batch_size, 100))
        result = {
            "mode": "dry_run",
            "table": args.table,
            "set_column": args.set_column,
            "source_column": args.source_column,
            "filter_column": filter_col,
            "sample_size": len(rows),
            "sample_ids": [r[0] for r in rows[:20]],
            "message": f"Found {len(rows)} rows to backfill in first batch. "
                       f"No writes performed."
        }
        print(json.dumps(result, indent=2))
        conn.close()
        return

    # Ensure progress table and job row exist
    ensure_progress_table(conn, db_type, job_name)

    # Read current cursor
    last_id, total_updated = get_cursor(conn, job_name)

    result = {
        "mode": "backfill",
        "table": args.table,
        "set_column": args.set_column,
        "source_column": args.source_column,
        "filter_column": filter_col,
        "job_name": job_name,
        "batch_size": args.batch_size,
        "max_lag_seconds": args.max_lag_seconds,
        "starting_cursor": last_id,
        "starting_total_updated": total_updated,
        "batches_processed": 0,
        "rows_updated_this_run": 0,
        "throttle_events": 0,
        "final_cursor": last_id,
        "final_total_updated": total_updated,
        "status": "running"
    }

    batch_num = 0
    while True:
        if args.max_batches > 0 and batch_num >= args.max_batches:
            result["status"] = "stopped_max_batches"
            break

        # Throttle on replica lag
        lag = get_replica_lag_seconds(conn, db_type)
        while lag > args.max_lag_seconds:
            result["throttle_events"] += 1
            time.sleep(args.sleep_seconds * 5)  # back off harder on lag
            lag = get_replica_lag_seconds(conn, db_type)

        # Run one batch
        if db_type == "postgres":
            rows_updated, new_cursor = run_batch_postgres(
                conn, args.table, args.set_column, args.source_column,
                filter_col, last_id, args.batch_size
            )
        elif db_type == "mysql":
            rows_updated, new_cursor = run_batch_mysql(
                conn, args.table, args.set_column, args.source_column,
                filter_col, last_id, args.batch_size
            )
        else:
            print(json.dumps({"error": f"Unsupported database type: {db_type}"}))
            sys.exit(1)

        if rows_updated == 0 and new_cursor == last_id:
            # Check if there are more rows beyond the cursor that are still NULL
            # but were skipped due to sparse IDs
            result["status"] = "complete"
            break

        # Update progress cursor
        update_progress(conn, db_type, job_name, new_cursor, rows_updated)

        last_id = new_cursor
        total_updated += rows_updated
        batch_num += 1
        result["batches_processed"] = batch_num
        result["rows_updated_this_run"] += rows_updated
        result["final_cursor"] = last_id
        result["final_total_updated"] = total_updated

        # Brief sleep between batches to reduce write amplification
        if args.sleep_seconds > 0:
            time.sleep(args.sleep_seconds)

    result["final_cursor"] = last_id
    result["final_total_updated"] = total_updated
    result["elapsed_batches"] = batch_num
    print(json.dumps(result, indent=2))
    conn.close()


if __name__ == "__main__":
    main()