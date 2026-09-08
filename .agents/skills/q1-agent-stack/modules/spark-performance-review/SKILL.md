---
name: spark-performance-review
description: Review Spark SQL and PySpark plans for shuffle, skew, partitioning, joins, serialization, memory, and measurable cost regressions.
category: "Data, ML & Research"
---

# Spark Performance Review

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário analisar o desempenho de jobs Apache Spark, diagnosticar data skew, otimizar shuffles, broadcast joins e alocação de memória de executores.


## Source and license boundary

Use Apache Spark APIs and documentation under Apache-2.0. Do not reproduce proprietary Databricks documentation or examples; cite vendor pages only when describing optional platform behavior.

## Workflow

1. Capture Spark/runtime version, logical/physical plan, input sizes/formats, partition counts, cluster shape, and observed metrics.
2. Confirm correctness and grain before tuning.
3. Identify exchanges/shuffles, skewed keys, spills, repeated scans, Cartesian joins, Python UDFs, unnecessary cache, and small-file overhead.
4. Verify join strategy from the physical plan. Broadcast only when the real build side safely fits executor memory.
5. Prefer built-in SQL/DataFrame functions over Python UDFs; measure any exception.
6. Tune partitioning from measured task size and skew, not fixed folklore values.
7. Compare before/after stages, bytes shuffled, spill, task distribution, runtime, and compute cost on equivalent inputs.
8. Test nulls, duplicate keys, non-deterministic ordering, late data, and adaptive execution behavior.

## Output

Finding, plan/metric evidence, correctness risk, smallest experiment, expected metric change, and rollback. No benchmark claim without reproducible artifacts.