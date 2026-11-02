---
name: anti-hallucination-evidence-gate
description: Evidence-first verification gate requiring unit test or terminal command evidence before accepting agent output.
---

# Anti-Hallucination Evidence Gate

## Objective
Mandate that no conclusion, test report, or refactoring outcome is accepted without verifiable terminal logs and reproducible test outputs.

## Protocol
- Rule 1: "No assertion without test output."
- Rule 2: "Log exact exit codes and execution durations."
- Rule 3: "Validate diff integrity before git commit."
