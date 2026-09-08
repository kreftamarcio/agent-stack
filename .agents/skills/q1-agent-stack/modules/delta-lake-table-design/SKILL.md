---
name: delta-lake-table-design
description: Design portable Delta Lake tables with explicit keys, schema policy, merge semantics, partitioning evidence, maintenance, and recovery tests.
category: "Design, Frontend & Creative"
---

# Delta Lake Table Design

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário projetar ou otimizar tabelas Delta Lake, definir particionamento, Z-Ordering, compactação e controle de versão temporal (Time Travel).


## Source and license boundary

Use only the exact upstream Delta Lake source, protocol, or example whose license and version were verified for the intended reuse. Apache-2.0 at repository level does not grant rights to unrelated third-party assets. Do not copy Databricks website prose, proprietary examples, UI assets, course content, or restricted materials. Cite external references and write independently when permission is unclear.

## Workflow

1. Define table purpose, grain, keys, update/delete semantics, readers, retention, engine/runtime compatibility, and expected volume.
2. Choose append, overwrite, or `MERGE` from source semantics. Prove merge-source uniqueness before execution and define deterministic conflict handling.
3. Enforce schema intentionally; version incompatible changes and test old/new readers.
4. Partition only from measured pruning and file-layout needs. Avoid high-cardinality partitions and tiny-file creation.
5. Define compaction, data skipping or clustering, retention, and time-travel requirements using features supported by the selected open-source engine/version.
6. Treat `VACUUM` as destructive lifecycle work. Confirm the exact implementation/version, active readers and writers, streaming checkpoints, concurrent jobs, retention policy, recovery window, and backup or restore path. Retention below the established safety window requires an impact preview and explicit approval; do not claim time travel for files already removed.
7. Make streaming checkpoints unique and durable; test replay and duplicate delivery.
8. Record source lineage, transaction/run identity, code commit, quality result, and any vendor-specific extension.

## Verification

Test duplicate source keys, late updates, deletes, schema drift, interrupted writes, replay, concurrent writers, unsafe retention requests, and recovery to a known table version. Keep vendor-only features in a clearly labeled optional adapter and do not present them as portable Delta behavior.
