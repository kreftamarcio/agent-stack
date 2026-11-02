---
name: calibration-curve-evaluator
description: Quantitative evaluation pattern calculating Expected Calibration Error (ECE) on model confidence scores.
---

# Calibration Curve Evaluator

## Objective
Verify that agent self-reported confidence scores (0.0 to 1.0) correlate accurately with actual empirical success rates.

## Calculation Protocol
1. Bin predictions into 10 confidence intervals ($[0.0, 0.1), [0.1, 0.2), \dots$).
2. For each bin, calculate mean confidence vs observed accuracy.
3. Compute Expected Calibration Error:
   $$\text{ECE} = \sum_{m=1}^M \frac{|B_m|}{N} |\text{acc}(B_m) - \text{conf}(B_m)|$$
