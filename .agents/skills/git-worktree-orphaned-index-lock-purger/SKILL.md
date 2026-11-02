---
name: git-worktree-orphaned-index-lock-purger
description: Detects and purges abandoned index.lock files left by crashed processes in worktree directories.
---

# Git Worktree Orphaned Index.Lock Purger

## Objective
Safely cleans up stale `.git/index.lock` and `.git/worktrees/<id>/index.lock` files left after abrupt process terminations or machine reboots.

## Recovery Steps
1. Verify the owning process ID (PID) recorded in lock is dead: `kill -0 <pid> 2>/dev/null || rm -f <lock-path>`.
2. Re-verify git index health: `git status`.
