---
name: hallucination-scoring-rubric
description: Quantitative grading rubric calculating Hallucination Index on generative AI response batches.
---

# Hallucination Scoring Rubric

## Objective
Quantify ungrounded assertions across evaluation datasets using a 0.00 to 1.00 Hallucination Index.

## Scoring Formula
$$\text{Hallucination Index} = \frac{\text{Contradicted Claims} + (0.5 \times \text{Unverifiable Claims})}{\text{Total Extracted Claims}}$$

## Acceptance Criteria
- Production deployments require Hallucination Index $\le 0.05$ on gold evaluation sets.
