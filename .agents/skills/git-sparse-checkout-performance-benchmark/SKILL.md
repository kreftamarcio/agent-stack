---
name: git-sparse-checkout-performance-benchmark
description: Performance benchmarking methodology quantifying git index sizes and command execution latencies.
---

# Git Sparse Checkout Performance Benchmark

## Objective
Quantify speedups in `git status`, `git add`, and `git checkout` when restricting working tree footprint via cone mode.

## Benchmark Metrics
- **Index Entry Count**: Number of tracked blobs in index (`git ls-files | wc -l`).
- **Status Duration (ms)**: Wall-clock latency of `time git status`.
- **Memory Footprint**: Working set size of git background daemons.
