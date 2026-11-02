---
name: promptfoo-benchmark-suite
description: Declarative test harness matrix using Promptfoo for red-teaming, regression testing, and hallucination scoring.
---

# Promptfoo Benchmark Suite

## Objective
Establish reproducible benchmark matrices evaluating prompt variations against gold assertion datasets.

## Structure
```yaml
prompts:
  - file://prompts/system_v1.txt
  - file://prompts/system_v2.txt

providers:
  - google:gemini-2.0-flash
  - google:gemini-1.5-pro

tests:
  - vars:
      input: "test query"
    assert:
      - type: is-json
      - type: latency
        threshold: 1500
```
