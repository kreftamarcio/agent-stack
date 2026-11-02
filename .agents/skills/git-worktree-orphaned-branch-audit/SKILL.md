---
name: git-worktree-orphaned-branch-audit
description: Audits orphaned branches left behind after deleted worktrees and suggests cleanups.
---

# Git Worktree Orphaned Branch Audit

## Objective
Detects local branches bound to deleted worktree directories that prevent standard `git branch -d` deletions due to stale `.git/worktrees` locks.

## Clean Routine
```bash
# Prune unlinked metadata locks
git worktree prune
# Audit branches without worktrees
git branch -vv | grep ': gone]'
```
