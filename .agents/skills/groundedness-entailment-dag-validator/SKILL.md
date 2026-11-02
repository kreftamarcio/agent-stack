---
name: groundedness-entailment-dag-validator
description: Cycle detection and topological sorting of evidence deduction graphs to mathematically guarantee non-circular reasoning.
---

# Groundedness Entailment DAG Validator

## Objective
Eliminate circular reasoning hallucinations (e.g. statement A justified by statement B, which is justified by statement A) in multi-agent debate logs.

## Topological Validation
Construct directed graph $G = (V, E)$. Run Tarjan's algorithm for Strongly Connected Components (SCC):
$$\text{If } |\text{SCC}| > 1 \implies \text{Reject: Circular Reasoning Detected}$$
