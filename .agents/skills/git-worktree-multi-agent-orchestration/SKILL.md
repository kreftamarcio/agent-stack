---
name: git-worktree-multi-agent-orchestration
description: Isolated parallel execution of autonomous agents using git worktrees sharing a unified repository object store.
---

# Git Worktree Multi-Agent Orchestration

## Objective
Enable multiple autonomous agents to concurrently checkout, edit, and test separate git branches without filesystem lock collisions or redundant clone storage.

## Architecture
```mermaid
graph TD
    Bare[".git Directory / Shared Objects"] --> WT1["Worktree 1 (Agent A: Feature A)"]
    Bare --> WT2["Worktree 2 (Agent B: Feature B)"]
    Bare --> WT3["Worktree 3 (Agent C: Evaluator)"]
```
