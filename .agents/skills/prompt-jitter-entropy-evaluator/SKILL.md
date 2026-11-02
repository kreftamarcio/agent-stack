---
name: prompt-jitter-entropy-evaluator
description: Measures output variance under slight prompt perturbations to detect instruction sensitivity.
---

# Prompt Jitter Entropy Evaluator

## Objective
Evaluates prompt stability by measuring token length variance and semantic drift when subtle syntactic perturbations (whitespace, punctuation) are introduced.

## Formulation
$$\text{CV} = \frac{\sigma}{\mu}$$
where $\text{CV} \le 0.15$ certifies an instruction as resilient to token jitter.
