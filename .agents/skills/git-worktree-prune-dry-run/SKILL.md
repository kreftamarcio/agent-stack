---
name: git-worktree-prune-dry-run
description: Dry-run validation before removing stale worktree references and unlinked metadata.
---

# Git Worktree Prune Dry Run

## Objective
Ensures worktree cleanup commands do not discard worktrees with uncommitted changes or active agent checkouts.

## Validation Routine
```bash
# Preview stale worktrees to prune without deleting
git worktree prune --dry-run --verbose
# Only commit prune if no active worktree paths are flagged
git worktree prune
```
