---
name: few-shot-diversity-maximizer
description: Determinantal Point Process selection maximizing both relevance and semantic diversity in few-shot prompt exemplars.
---

# Few-Shot Diversity Maximizer

## Objective
Prevent in-context exemplar redundancy by selecting demonstration examples that span diverse failure modes and domain scenarios.

## Optimization Objective
$$\max_{S \subseteq \mathcal{Y}, |S| = k} \det(L_S)$$
Where $L$ is the kernel matrix factoring both query similarity and inter-exemplar diversity.
