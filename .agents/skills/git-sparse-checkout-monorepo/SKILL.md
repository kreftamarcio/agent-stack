---
name: git-sparse-checkout-monorepo
description: Heuristic methodology for enterprise cone-mode sparse-checkouts across multi-gigabyte monorepos.
---

# Git Sparse Checkout for Monorepos

## Objective
Limit working directory disk and token index overhead by using cone-mode sparse-checkouts for specific package trees.

## Workflow
```bash
# Initialize cone mode
git sparse-checkout init --cone
# Set active service paths
git sparse-checkout set services/auth packages/common
# Verify checked out directories
git sparse-checkout list
```
