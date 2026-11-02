---
name: multi-agent-consensus-voting
description: Weighted Borda-count consensus voting among divergent subagent recommendations before applying destructive mutations.
---

# Multi-Agent Consensus Voting

## Objective
Prevent erroneous single-agent architectural alterations by requiring quorum agreement across specialized reviewer agents before merging.

## Voting Protocol
1. Each agent ranks candidate actions from 1 to $N$.
2. Compute Borda points: $\text{Points}(c) = \sum_{a} (N - \text{Rank}_a(c))$.
3. Require supermajority ($\ge 66\%$) consensus before authorizing git pushes to protected branches.
