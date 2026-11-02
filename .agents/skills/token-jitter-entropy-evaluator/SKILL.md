---
name: token-jitter-entropy-evaluator
description: Latency variance and inter-chunk jitter evaluation for high-throughput streaming agent outputs.
---

# Token Jitter & Entropy Evaluator

## Objective
Detect streaming degradation, network buffer pauses, and generation stalls across LLM API endpoints.

## Metrics
- **Mean Inter-Chunk Latency (ms)**: Average time elapsed between successive token chunks.
- **Jitter Standard Deviation (ms)**: Variance of chunk inter-arrival intervals.
- **Stall Ratio**: Percentage of chunk intervals exceeding $3\times$ the baseline mean latency.
