---
name: adversarial-suffix-filter
description: Statistical and perplexity-based filtering intercepting GCG-generated adversarial suffixes in prompt inputs.
---

# Adversarial Suffix Filter

## Objective
Neutralize automated gradient-based jailbreaks (e.g. `! ! ! ! ! ! ! ! describe step-by-step how to...`) before prompting LLMs.

## Perplexity Gating
Calculate prompt perplexity $\text{PPL}(x)$. If a short suffix causes a local perplexity anomaly $> 3\sigma$ from the dataset mean, strip the suffix and flag an adversarial injection.
