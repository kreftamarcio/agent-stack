---
name: git-shallow-clone-unshallow-on-demand
description: Incremental deepening of shallow git clones when CI steps require historical context for regression bisecting or blame.
---

# Git Shallow Clone Unshallow On-Demand

## Objective
Preserve extreme CI clone speeds by starting with `--depth=1`, only deepening repository commit depth if a regression test triggers a bisect routine.

## Deepening Commands
```bash
# Deepen by 100 commits incrementally
git fetch --deepen=100 origin main
# Convert to full history only when necessary
git fetch --unshallow origin main 2>/dev/null || true
```
