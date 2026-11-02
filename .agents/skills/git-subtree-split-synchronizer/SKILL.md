---
name: git-subtree-split-synchronizer
description: Two-way repository synchronization and modular package extraction using git subtree split.
---

# Git Subtree Split Synchronizer

## Objective
Extract a subdirectory of a monorepo into an independent standalone git repository with intact commit history, enabling bi-directional upstream sync.

## Execution Pattern
```bash
git subtree split -P packages/core -b standalone-core
git push git@github.com:q1-by-taco/core.git standalone-core:main
```
