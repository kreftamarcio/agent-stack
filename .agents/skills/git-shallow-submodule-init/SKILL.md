---
name: git-shallow-submodule-init
description: Depth-bounded shallow submodule initialization patterns minimizing CI download bandwidth.
---

# Git Shallow Submodule Init

## Objective
Accelerate multi-repository agent build setups by preventing submodules from downloading decades of historical commits.

## Workflow Command
```bash
git submodule update --init --recursive --depth 1 --single-branch --jobs 4
```
