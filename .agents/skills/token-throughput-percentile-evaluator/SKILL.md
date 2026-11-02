---
name: token-throughput-percentile-evaluator
description: Percentile distribution calculation (p50, p90, p99) for streaming token throughput metrics.
---

# Token Throughput Percentile Evaluator

## Objective
Assess generation consistency across large batch evaluation runs using non-parametric percentile statistics.

## Statistical Framework
- **p50 (Median)**: Baseline streaming throughput (tokens/sec).
- **p90**: Threshold below which 90% of requests complete.
- **p99 (Tail Latency)**: Edge case streaming stalls indicating network or inference choke points.
