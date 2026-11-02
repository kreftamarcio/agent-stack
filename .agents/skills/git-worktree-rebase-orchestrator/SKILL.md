---
name: git-worktree-rebase-orchestrator
description: Safe rebasing across linked worktrees cleanly without checkout conflicts.
---

# Git Worktree Rebase Orchestrator

## Objective
Orchestrates clean rebase sequences across multi-agent git worktrees without causing working directory conflicts or dirty stash corruptions.

## Rebase Pipeline
```bash
# Check worktree status
git worktree list --porcelain
# Rebase linked worktree against upstream main cleanly
git -C <worktree-path> rebase origin/main
```
