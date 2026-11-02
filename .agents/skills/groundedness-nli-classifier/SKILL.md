---
name: groundedness-nli-classifier
description: Natural Language Inference premise-hypothesis entailment verification for automated claim-by-claim hallucination gating.
---

# Groundedness NLI Classifier

## Objective
Provide mathematical rigor to anti-hallucination pipelines by transforming generated responses into atomic claims and checking logical entailment against retrieved context documents.

## Entailment Scoring
$$\text{Groundedness} = \frac{\sum_{i=1}^N \mathbb{I}(\text{NLI}(C_i, \text{Context}) = \text{Entailment})}{N}$$
Where $C_i$ are extracted atomic statements. A score $< 1.0$ triggers immediate revision.
