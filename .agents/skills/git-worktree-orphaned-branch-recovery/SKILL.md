---
name: git-worktree-orphaned-branch-recovery
description: Recovers dangling uncommitted changes from accidentally pruned worktrees via reflog parsing.
---

# Git Worktree Orphaned Branch Recovery

## Objective
Provides non-destructive disaster recovery routines to resurrect commit trees and stashes created inside worktrees that were prematurely deleted from disk.

## Recovery Routine
```bash
# Locate unreachable commits from the worktree HEAD
git fsck --lost-found --unreachable | grep commit
# Restore recovered tree to a named rescue branch
git branch rescue/lost-worktree <commit-hash>
```
