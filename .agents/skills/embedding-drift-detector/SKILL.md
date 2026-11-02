---
name: embedding-drift-detector
description: Continuous statistical distance monitoring over dense vector retrieval distributions to detect RAG index concept drift.
---

# Embedding Drift Detector

## Objective
Detect silent degradation in vector search quality by comparing continuous sliding windows of query-passage cosine similarities against a reference baseline.

## Statistical Distance Metric
$$D_{\text{KS}} = \sup_x |F_{\text{curr}}(x) - F_{\text{ref}}(x)|$$
Where $D_{\text{KS}}$ is the two-sample Kolmogorov-Smirnov statistic. If $p < 0.01$, trigger vector re-indexing.
