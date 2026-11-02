---
name: git-stash-branch-recovery
description: Heuristic methodology for recovering orphaned git stashes into dedicated feature branches.
---

# Git Stash Branch Recovery

## Objective
Safely pop or branch off dangling stashes without dirtying current working tree states.

## Directives
```bash
# Inspect stash list
git stash list
# Create recovery branch directly from stash
git stash branch recovery/stash-0 stash@{0}
```
