---
name: hallucination-penalty-calibrated-ranker-v2
description: Calibrated candidate ranking with non-linear penalties for ungrounded assertions.
---

# Hallucination Penalty Calibrated Ranker v2

## Objective
Applies exponential penalties to candidate agent completions that introduce ungrounded claims, prioritizing factual verifiability over length.

## Penalty Function
$$S_{\text{calibrated}} = S_{\text{base}} \cdot \exp\left(-\lambda \cdot \frac{U}{N}\right)$$
where $U$ is the ungrounded claim count, $N$ is total claims, and $\lambda = 2.5$.
