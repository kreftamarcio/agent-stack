---
name: git-worktree-prune-stale-locks
description: Garbage collection and administrative pruning of orphaned git worktree administrative records across agent workers.
---

# Git Worktree Prune Stale Locks

## Objective
Prevent git repository corruption and stale branch lockouts caused by killed or crashed autonomous agent sub-processes.

## Cleanup Routine
```bash
# Unlock abandoned worktrees
git worktree unlock --reason="Container terminated" .worktrees/agent-stale 2>/dev/null || true
# Prune disconnected worktree metadata
git worktree prune --verbose --expire=now
```
