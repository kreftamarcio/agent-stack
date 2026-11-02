---
name: multi-turn-faithfulness-drift-tracker
description: Trajectory scoring tracking the decay of factual grounding across 10+ turn agent interactions.
---

# Multi-Turn Faithfulness Drift Tracker

## Objective
Detect progressive hallucination accumulation in long conversational agent sessions as earlier grounded facts are corrupted by conversational noise.

## Metric
$$\text{Drift}(t) = \text{FactualScore}(t) - \text{FactualScore}(t - 1)$$
If $\sum \text{Drift} < -0.30$, trigger memory compaction or full trajectory reset.
