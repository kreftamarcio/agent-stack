---
name: pairwise-preference-evaluator
description: Bradley-Terry pairwise preference ranking methodology for evaluating competing LLM response candidates.
---

# Pairwise Preference Evaluator

## Objective
Rank competing prompt variations through randomized A/B pairwise comparisons, calculating Elo scores.

## Bias Countermeasures
- Randomize model candidate presentation order (A vs B, B vs A) to neutralize position bias.
- Anonymize model identities from the evaluation judge prompt.
