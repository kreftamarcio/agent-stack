---
name: chain-of-thought-fidelity-verifier
description: Structural and causal step verification checking that reasoning steps logically deduce the terminal output.
---

# Chain of Thought Fidelity Verifier

## Objective
Detect unfaithful reasoning (where the model arrives at the correct answer through hallucinated or erroneous intermediate steps).

## Verification Procedure
1. Extract step-by-step propositions $S_1, S_2, \dots, S_n$.
2. Formally check entailment between consecutive steps: $\text{Entails}(S_i, S_{i+1})$.
3. Flag ungrounded leaps or retroactive justifications.
