---
name: chain-of-thought-step-redundancy-pruner
description: Eliminating circular reasoning loops and redundant tautologies in intermediate chain-of-thought steps.
---

# Chain of Thought Step Redundancy Pruner

## Objective
Compress multi-step agent reasoning logs before caching by pruning duplicate self-corrections and redundant restatements of known constraints.

## Pruning Heuristic
A reasoning step $S_k$ is redundant if:
$$\text{SemanticOverlap}(S_k, S_{<k}) > 0.85 \quad \text{and} \quad \Delta\text{Knowledge}(S_k) = 0$$
