---
name: chain-of-thought-redundancy-pruner-v2
description: Prunes circular reasoning loops and redundant justification sentences from reasoning traces.
---

# Chain of Thought Redundancy Pruner v2

## Objective
Compresses multi-step agent reasoning transcripts by eliminating verbatim restatements of intermediate observations without losing deductive validity.

## Pruning Heuristic
- Detect n-gram repetition across consecutive thought steps: $J(T_i, T_{i-1}) > 0.80$.
- Retain only the delta clause containing newly discovered state.
