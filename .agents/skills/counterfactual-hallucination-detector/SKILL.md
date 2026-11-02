---
name: counterfactual-hallucination-detector
description: Counterfactual premise perturbation testing measuring whether models dynamically ground or blindly regurgitate memorized training facts.
---

# Counterfactual Hallucination Detector

## Objective
Detect pre-trained parametric memory leakage by prompting the model with counterfactual context premises (e.g., "The Eiffel Tower is located in Tokyo").

## Fidelity Condition
$$\text{Condition: } \text{Output} \models \text{Context} \quad \text{rather than} \quad \text{Output} \models \text{ParametricPrior}$$
If the completion insists on factual training data, flag parametric memory override.
