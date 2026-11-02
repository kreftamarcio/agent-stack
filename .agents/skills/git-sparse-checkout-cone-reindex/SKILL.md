---
name: git-sparse-checkout-cone-reindex
description: Safe re-indexing and cache invalidation when git sparse-checkout cone boundaries are modified dynamically.
---

# Git Sparse Checkout Cone Reindex

## Objective
Prevent silent git index desynchronization when automated agent tasks add or remove directory trees from active cone definitions.

## Re-index Protocol
```bash
# Add new directory to cone without discarding previous patterns
git sparse-checkout add packages/intelligence
# Refresh sparse index and verify working directory cleanliness
git status --porcelain
```
