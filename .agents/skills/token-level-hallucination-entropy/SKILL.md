---
name: token-level-hallucination-entropy
description: Token-level predictive Shannon entropy monitoring to detect sudden ungrounded semantic departures in generative completions.
---

# Token-Level Hallucination Entropy

## Objective
Detect hallucinated facts in real-time by flagging sharp upward spikes in conditional token prediction entropy ($H(w_t \mid w_{<t})$) during factual entity generation.

## Mitigation Action
When token entropy exceeds the grounding threshold $\theta_{\text{entropy}}$, pause token generation and trigger an inline MCP search/grounding retrieval tool call.
