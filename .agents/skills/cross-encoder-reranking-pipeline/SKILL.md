---
name: cross-encoder-reranking-pipeline
description: High-precision neural reranking of bi-encoder vector search candidates to maximize context injection relevance.
---

# Cross-Encoder Reranking Pipeline

## Objective
Mitigate the "lost in the middle" phenomenon and eliminate irrelevant context noise before prompting LLMs by applying full-attention cross-encoders.

## Pipeline Architecture
1. Bi-encoder retrieval returns top-50 documents.
2. Cross-encoder scores query-document pairs simultaneously.
3. Top-5 highest scoring passages injected into LLM context.
