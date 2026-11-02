---
name: response-length-penalty-evaluator
description: Quantitative conciseness evaluation penalizing unnecessary wordiness and preamble fluff.
---

# Response Length Penalty Evaluator

## Objective
Enforce dense, high-information communication by penalizing completions that exceed optimal character lengths for the task.

## Scoring Equation
$$\text{Score} = \text{Fidelity} - \alpha \max(0, \text{Length} - \text{Target Length})$$
Where $\alpha$ is the brevity penalty weight coefficient.
