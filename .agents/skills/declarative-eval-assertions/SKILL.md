---
name: declarative-eval-assertions
description: Reusable declarative assertion library for grading LLM and agent outputs against gold schemas.
---

# Declarative Eval Assertions

## Objective
Standardize assertion definitions across evaluation frameworks (Promptfoo, DeepEval, DSPy) using declarative YAML schemas.

## Assertion Catalog
- `equals`: Exact byte match.
- `contains-json`: Validates embedded JSON object against schema.
- `levenshtein`: Edit distance threshold.
- `regex`: Regular expression boundary check.
- `latency-ms`: Maximum execution duration ceiling.
