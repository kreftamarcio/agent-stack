---
name: system-prompt-adversarial-perturbation-evaluator
description: Measuring model instruction adherence resilience against semantic perturbations and homoglyph mutations.
---

# System Prompt Adversarial Perturbation Evaluator

## Objective
Quantify system prompt robustness by testing whether minor synonym swaps or whitespace perturbations cause instruction compliance degradation.

## Robustness Metric
$$\text{Adherence Rate} = \frac{\sum_{i=1}^M \mathbb{I}(\text{Output}(P'_i) \models \text{Rules})}{M}$$
Where $P'_i$ are perturbed variants of the core system prompt.
