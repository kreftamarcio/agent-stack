---
name: git-sparse-index-acceleration
description: Turbocharging git status and commit performance via index.sparse configuration in enterprise monorepos.
---

# Git Sparse Index Acceleration

## Objective
Reduce memory footprint and CPU cycles during index read/write operations by maintaining a sparse index that only expands active directory subtrees.

## Configuration Command
```bash
git config --local index.sparse true
git sparse-checkout init --cone --sparse-index
```
