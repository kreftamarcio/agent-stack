---
name: git-rebase-onto-divergent-cleanup
description: Surgical branch splicing and upstream re-anchoring using git rebase --onto for complex monorepo histories.
---

# Git Rebase Onto Divergent Cleanup

## Objective
Extract a commit range from an obsolete or divergent parent branch and cleanly transplant it directly onto the tip of `main` without bringing along historical divergence.

## Execution Syntax
```bash
# Transplant commits between upstream-old and topic onto origin/main
git rebase --onto origin/main upstream-old topic
```
