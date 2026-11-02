---
name: few-shot-dynamic-example-selector
description: Semantic retrieval and token-budget-aware selection of dynamic few-shot demonstration exemplars.
---

# Few-Shot Dynamic Example Selector

## Objective
Maximize prompt in-context learning effectiveness by selecting the top-k most relevant demonstration pairs while strictly observing token constraints.

## Selection Algorithm
1. Embed incoming user query $q$.
2. Compute cosine similarity against candidate exemplar pool.
3. Greedily pack exemplars into token budget $B$ in descending similarity order.
