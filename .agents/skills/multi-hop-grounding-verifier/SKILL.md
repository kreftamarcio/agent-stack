---
name: multi-hop-grounding-verifier
description: Multi-hop reasoning verification validating transitive grounding edges in citation graphs.
---

# Multi-Hop Grounding Verifier

## Objective
Ensures complex deductions involving multiple premises ($A \rightarrow B \rightarrow C$) maintain valid citation linkages at every inference hop to prevent deductive hallucinations.

## Graph Verification Rules
1. Every intermediary proposition $P_k$ must cite an explicit source $S_i$.
2. Transitive entailment $P_1 \wedge P_2 \models C$ must pass natural language inference (NLI) scoring $\ge 0.85$.
