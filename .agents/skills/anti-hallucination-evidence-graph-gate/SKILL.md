---
name: anti-hallucination-evidence-graph-gate
description: Enforces connected graph topology between generated response assertions and source groundings.
---

# Anti-Hallucination Evidence Graph Gate

## Objective
Certifies that every factual claim in generated text is part of a connected component containing at least one verifiable external citation node in the grounding graph.

## Gate Criteria
$$\forall c \in C_{\text{claims}}, \quad \text{PathExists}(c, S) = \text{True}$$
where $S$ is the set of ground truth document spans.
