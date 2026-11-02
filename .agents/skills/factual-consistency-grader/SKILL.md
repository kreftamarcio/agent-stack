---
name: factual-consistency-grader
description: Automated factual consistency evaluation checking claims against source ground truth documents.
---

# Factual Consistency Grader

## Objective
Detect hallucinations by cross-referencing response sentences against reference context sentences using NLI (Natural Language Inference).

## Protocol
1. Deconstruct candidate response into atomic factual claims.
2. For each claim, evaluate entailment vs contradiction against source corpus.
3. Compute Consistency Ratio: $\frac{\text{Entailed Claims}}{\text{Total Claims}}$.
