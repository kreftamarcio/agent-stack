---
name: continuous-eval-pipeline
description: CI/CD integration of automated evaluation benchmarks on every pull request.
---

# Continuous Eval Pipeline

## Objective
Ensure prompt changes and model upgrades do not cause silent regressions in reasoning accuracy or latency budgets.

## Architecture
- PR Trigger -> GitHub Action triggers eval job.
- Gold assertion suite executed against model endpoint.
- Comparison report posted as PR review comment with delta metrics.
