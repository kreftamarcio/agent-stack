---
name: git-worktree-bare-branch-reconciler
description: Reconciles bare repository heads with active linked worktree branches during prune operations.
---

# Git Worktree Bare Branch Reconciler

## Objective
Safeguards branch deletions against active linked worktrees in bare repository configurations by reconciling branch pointers before unlinking.

## Reconcile Check
```bash
# Check if branch is checked out in any worktree
git worktree list --porcelain | grep "^branch refs/heads/<target-branch>$"
```
