---
name: delta-lake-table-design
description: Design portable Delta Lake tables with explicit keys, schema policy, merge semantics, partitioning evidence, maintenance, and recovery tests.
---

# Delta Lake Table Design

## Source and license boundary

Base implementation on the open-source Delta Lake specification/project under Apache-2.0. Do not copy Databricks website prose, proprietary examples, UI assets, or restricted materials. Cite links instead.

## Workflow

1. Define table purpose, grain, keys, update/delete semantics, readers, retention, and expected volume.
2. Choose append, overwrite, or `MERGE` from source semantics. Prove merge-source uniqueness before execution.
3. Enforce schema intentionally; version incompatible changes and test old/new readers.
4. Partition only from measured pruning and file-layout needs. Avoid high-cardinality partitions and tiny-file creation.
5. Define compaction, data skipping/clustering strategy, vacuum/retention, and time-travel requirements without deleting files needed by active readers.
6. Make streaming checkpoints unique and durable; test replay and duplicate delivery.
7. Record source lineage, transaction/run identity, code commit, and quality result.

## Verification

Test duplicate source keys, late updates, deletes, schema drift, interrupted writes, replay, concurrent writers, and recovery to a known table version. Keep vendor-only features in a clearly labeled optional adapter.