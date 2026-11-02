---
name: git-worktree-detached-head-safe-guard
description: Prevents worktree creation in detached HEAD states to preserve commit lineages.
---

# Git Worktree Detached HEAD Safe Guard

## Objective
Ensures every agent git worktree is strictly bound to a named feature branch rather than a detached commit hash, preventing unreachable commits during garbage collection.

## Safe Creation Routine
```bash
# Refuse creation if no branch name is provided
git worktree add -b feat/<name> <path> origin/main
```
