---
name: git-cherry-pick-sequence
description: Heuristic methodology for applying ordered linear commit ranges across maintenance branches.
---

# Git Cherry Pick Sequence

## Objective
Safely port a contiguous range of related commits from feature branches into release branches without manual merge friction.

## Commands
```bash
# Cherry-pick commit range [start_commit..end_commit]
git cherry-pick start_commit^..end_commit
# Resolve any conflict before proceeding
git cherry-pick --continue
```
