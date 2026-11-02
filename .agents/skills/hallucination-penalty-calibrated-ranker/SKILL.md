---
name: hallucination-penalty-calibrated-ranker
description: Re-ranking candidate generative completions by factoring calibrated hallucination penalty scores.
---

# Hallucination Penalty Calibrated Ranker

## Objective
Select the most reliable answer among candidate trajectories by penalizing ungrounded claims more heavily than stylistic preferences.

## Ranking Objective
$$\text{RankScore}(y) = \text{FluencyScore}(y) - \lambda \sum_{i} \text{RiskPenalty}(c_i)$$
Where $c_i$ are ungrounded atomic propositions and $\lambda = 2.5$.
