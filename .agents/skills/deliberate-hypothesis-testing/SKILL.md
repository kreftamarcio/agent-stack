---
name: deliberate-hypothesis-testing
description: Scientific method applied to software debugging and agentic problem solving.
---

# Deliberate Hypothesis Testing

## Objective
Prevent trial-and-error shotgun debugging by requiring an explicit written hypothesis before modifying any code.

## Protocol
1. **Formulate Hypothesis**: "I hypothesize that error X is caused by variable Y being None at line Z."
2. **Design Falsification Test**: Write an assertion or minimal test reproducing the failure.
3. **Execute Test**: If the test passes, the hypothesis is FALSIFIED; reject and form a new hypothesis.
4. **Targeted Remedy**: Modify code only when the hypothesis has been verified.
