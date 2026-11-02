---
name: git-submodule-synchronizer
description: Heuristic methodology for updating, pinning, and synchronizing git submodules without detached HEAD anomalies.
---

# Git Submodule Synchronizer

## Objective
Safely initialize and update nested submodules across agent workflows while preventing detached HEAD state issues.

## Directives
```bash
# Recursive submodule sync
git submodule update --init --recursive
# Pin to specific branch tracking
git submodule update --remote --merge
```
