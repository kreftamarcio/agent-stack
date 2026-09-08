# Data Skills Official Source Matrix

Verified on 2026-08-27. This matrix records the official baseline used to audit the 12 data skills. Runtime behavior must still be checked against the exact installed version before execution.

| Skill | Official baseline | Rules grounded by the source |
|---|---|---|
| `sql-query-review` | PostgreSQL 18 SQL and planner documentation; engine-specific documentation required for non-PostgreSQL SQL | Three-valued logic, deterministic semantics, engine-specific plan analysis |
| `postgres-schema-design` | PostgreSQL 18: Data Definition, Constraints, Data Types, Privileges, Row Security | Native types, constraints, relationships, schemas, security boundaries |
| `postgres-index-advisor` | PostgreSQL 18: Indexes and `CREATE INDEX` | Access methods, operator classes, partial/expression/covering indexes, concurrent builds |
| `postgres-explain-analyze` | PostgreSQL 18: Using `EXPLAIN`; `pg_test_timing` | Execution behavior, estimates versus actuals, loops, buffers, instrumentation overhead |
| `postgres-migration-safety` | PostgreSQL 18: `ALTER TABLE`, Explicit Locking, `CREATE INDEX` | Lock/rewrite review, transaction restrictions, staged validation, concurrent-index failure handling |
| `data-contract-design` | Open Data Contract Standard 3.1.0, Apache-2.0 | Versioned contracts, logical/physical schema, quality, teams/roles, support, SLA, infrastructure |
| `medallion-pipeline-contract` | Databricks medallion architecture documentation, reference-only | Bronze/raw, Silver/validated, Gold/business-ready as a recommended layered pattern |
| `incremental-backfill-idempotency` | Databricks Lakeflow processing guarantees, reference-only | Idempotency versus processing guarantees, replay, retries, end-to-end effects |
| `data-quality-expectations` | Databricks Lakeflow expectations documentation, reference-only | Expectations, record handling, metrics, quarantine and publication decisions |
| `data-lineage-provenance` | OpenLineage specification 1.52.0 | Job, Run, Dataset, namespaces, lifecycle events, standard/custom facets |
| `delta-lake-table-design` | Delta Lake documentation and upstream repository; verify exact release compatibility | ACID, optimistic concurrency, `MERGE`, batch/streaming, schema, retention, `VACUUM` |
| `spark-performance-review` | Apache Spark 4.2.0 documentation | Plans, caching, partitions, join strategies, statistics, AQE, skew and version-aware UDF behavior |

## Canonical links

- PostgreSQL current documentation: https://www.postgresql.org/docs/current/
- PostgreSQL `EXPLAIN`: https://www.postgresql.org/docs/current/using-explain.html
- PostgreSQL `CREATE INDEX`: https://www.postgresql.org/docs/current/sql-createindex.html
- PostgreSQL explicit locking: https://www.postgresql.org/docs/current/explicit-locking.html
- PostgreSQL `ALTER TABLE`: https://www.postgresql.org/docs/current/sql-altertable.html
- PostgreSQL constraints: https://www.postgresql.org/docs/current/ddl-constraints.html
- ODCS 3.1.0: https://bitol-io.github.io/open-data-contract-standard/v3.1.0/
- OpenLineage specification: https://openlineage.io/docs/spec/
- Databricks medallion architecture: https://docs.databricks.com/aws/en/lakehouse/medallion
- Lakeflow processing guarantees: https://docs.databricks.com/aws/en/ldp/best-practices/processing-guarantees
- Lakeflow expectations: https://docs.databricks.com/aws/en/ldp/expectations
- Delta Lake documentation: https://docs.delta.io/
- Delta Lake releases and Spark compatibility: https://docs.delta.io/releases/
- Apache Spark performance tuning: https://spark.apache.org/docs/latest/sql-performance-tuning.html
- PySpark UDF reference: https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.functions.udf.html

## Enforcement

A future rule change must update this matrix with its exact official source and verification date. Vendor documentation is cited as reference and is not copied into skills. Unresolved version, licensing, or behavioral conflicts block the affected claim.
