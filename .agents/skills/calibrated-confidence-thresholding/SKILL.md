---
name: calibrated-confidence-thresholding
description: Mathematical calibration of LLM log-probabilities to produce trustworthy confidence bounds for automated actions.
---

# Calibrated Confidence Thresholding

## Objective
Map raw LLM generation logits and token probabilities to true empirical probabilities using temperature scaling or isotonic regression.

## Verification Gate
Actions with calibrated confidence below $\tau = 0.85$ trigger mandatory self-reflection or request human-in-the-loop confirmation.
