---
name: contrastive-prompt-evaluation
description: Pairwise contrastive evaluation protocol measuring delta output improvements across system prompt variations.
---

# Contrastive Prompt Evaluation

## Objective
Quantify incremental gain from prompt edits by running pairwise blind evals on deterministic test batteries.

## Evaluation Metric
$$\Delta = \frac{\text{Wins}(P_B) - \text{Wins}(P_A)}{\text{Total Pairs}}$$
Where $P_B$ is candidate prompt and $P_A$ is baseline.
