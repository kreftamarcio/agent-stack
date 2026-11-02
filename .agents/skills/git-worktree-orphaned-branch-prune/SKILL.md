---
name: git-worktree-orphaned-branch-prune
description: Automated discovery and deletion of orphaned temporary branches after worktree directory removal.
---

# Git Worktree Orphaned Branch Prune

## Objective
Prevent branch namespace bloat in long-running agent swarms by safely purging branches whose worktree checkouts have been unlinked.

## Prune Routine
```bash
# List worktrees and prune stale metadata
git worktree prune --expire=now
# Delete merged feature branches safely
git branch --merged main | grep -E '^\s*(feat|chore)/' | xargs -r git branch -d
```
