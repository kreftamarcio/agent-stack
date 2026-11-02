---
name: entropy-penalty-optimizer
description: Contextual temperature, top-p, and presence penalty tuning heuristics for predictable agent completions.
---

# Entropy Penalty Optimizer

## Objective
Tune generation hyper-parameters dynamically based on task type: determinism for code/JSON vs diversity for brainstorming.

## Calibration Presets
- **Code & Tool Execution**: `temperature=0.0`, `top_p=0.95`, `presence_penalty=0.0`
- **Architectural Synthesis**: `temperature=0.4`, `top_p=0.95`, `presence_penalty=0.1`
- **Creative Exploration**: `temperature=0.8`, `top_p=0.98`, `presence_penalty=0.3`
