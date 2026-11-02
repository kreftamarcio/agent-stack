---
name: token-budget-window-smoother
description: Exponential Moving Average (EMA) smoothing for LLM token consumption rates.
---

# Token Budget Window Smoother

## Objective
Prevents sudden rate limit exhaustion by applying an exponential moving average (EMA) to rolling token throughput.

## Formulation
$$\text{EMA}_t = \alpha \cdot \text{Tokens}_t + (1 - \alpha) \cdot \text{EMA}_{t-1}$$
where $\alpha = 0.2$ smooths burst consumption while alerting when load factor exceeds 85%.
