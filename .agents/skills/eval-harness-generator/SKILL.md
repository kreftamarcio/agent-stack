---
name: eval-harness-generator
description: Automated evaluation harness for LLM assertions, deterministic regression testing, and hallucination scoring.
---

# Eval Harness Generator

## Objective
Build resilient automated assertion suites for generative AI pipelines, validating exact JSON schemas, factual grounding, and semantic embeddings before deployment.

## Methodology
1. **Assertion Taxonomy**:
   - Deterministic checks (JSON schema, regex syntax, boundary lengths).
   - LLM-as-a-judge checks (semantic faithfulness, tone conformity).
   - Performance checks (latency ceiling, token budget efficiency).

2. **Zero-Drift Regression Gates**:
   - Fail CI if hallucination rate exceeds 0.0% on grounded gold datasets.
