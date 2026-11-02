---
name: semantic-grounding-recall-evaluator
description: Quantitative measurement of key entity and numerical fact recall between source context and generated output.
---

# Semantic Grounding Recall Evaluator

## Objective
Ensure that critical facts (dates, monetary amounts, technical identifiers) from prompt context are faithfully preserved in summary generations.

## Recall Score
$$\text{Recall} = \frac{|\text{Entities}(\text{Output}) \cap \text{Entities}(\text{Context})|}{|\text{Entities}(\text{Context})|}$$
