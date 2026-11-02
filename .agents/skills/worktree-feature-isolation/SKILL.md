---
name: worktree-feature-isolation
description: Git worktree management for parallel subagent executions, preventing branch collisions and lock contention.
---

# Worktree Feature Isolation

## Objective
Enable multi-agent swarms to independently checkout, test, and commit features in dedicated filesystem worktrees without git lock file contention.

## Commands
```bash
git worktree add ../worktree-agent-1 feat/branch-1
# Execute isolated changes & tests
git worktree remove ../worktree-agent-1
```
