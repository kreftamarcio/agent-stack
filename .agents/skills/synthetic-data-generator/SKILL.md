---
name: synthetic-data-generator
description: Few-shot bootstrapping and synthetic dataset synthesis for agent benchmarking.
---

# Synthetic Data Generator

## Objective
Generate diverse, high-coverage synthetic test cases from gold seed exemplars to stress-test agent tools and prompts.

## Generation Directives
1. **Edge Case Injection**: Synthesize inputs with boundary lengths, rare Unicode symbols, and malformed syntax.
2. **Deterministic Seed Ordering**: Ensure reproducible data batches across model evaluations.
3. **Filter Redundancy**: Compute Jaccard/embedding similarity to prune duplicate samples.
