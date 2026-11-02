---
name: git-worktree-rebase-autostash
description: Automated rebase workflow with autoStash enabling uninterrupted branch syncing in parallel agent worktrees.
---

# Git Worktree Rebase AutoStash

## Objective
Prevent rebase aborts caused by uncommitted local scratch files when synchronizing long-lived agent branches with `origin/main`.

## Configuration & Command
```bash
# Configure local repo to auto-stash dirty state during rebase
git config --local rebase.autoStash true
git pull --rebase origin main
```
