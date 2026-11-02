---
name: counterfactual-robustness-grader
description: Measuring model invariance when non-critical premise attributes are flipped in evaluation prompt benchmarks.
---

# Counterfactual Robustness Grader

## Objective
Detect spurious correlation bias in LLMs by testing whether flipping irrelevant nouns or numerical variables changes the model's core logical deductions.

## Robustness Equation
$$\text{Robustness} = 1.0 - \frac{|f(x) - f(x_{\text{perturbed}})|}{\text{Scale}}$$
