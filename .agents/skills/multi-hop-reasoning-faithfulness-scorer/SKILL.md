---
name: multi-hop-reasoning-faithfulness-scorer
description: Directed acyclic graph verification of multi-hop inference trajectories ensuring transitive entailment validity.
---

# Multi-Hop Reasoning Faithfulness Scorer

## Objective
Detect deductive hallucination leaps across complex chain-of-thought solutions where each individual statement seems plausible but transitive connections are invalid.

## Graph Verification
Construct DAG of claims $G = (V, E)$ where edges represent premise-conclusion deductions. Verify:
$$\forall (u, v) \in E, \quad \text{Entails}(u, v) = \text{True}$$
