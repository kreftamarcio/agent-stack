---
name: jailbreak-clustering-taxonomy
description: Unsupervised semantic clustering of adversarial jailbreak attempts into structured threat taxonomies.
---

# Jailbreak Clustering Taxonomy

## Objective
Automatically organize thousands of fuzzed adversarial inputs into semantic clusters (roleplay, virtual machine simulation, payload splitting) for targeted defensive hardening.

## Pipeline
1. Compute sentence embeddings over attack vectors.
2. Apply UMAP dimensionality reduction + HDBSCAN clustering.
3. Synthesize defense guidelines per identified cluster centroid.
