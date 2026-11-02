---
name: git-sparse-checkout-cone-ci-matrix
description: Accelerating GitHub Actions matrix jobs by applying targeted cone-mode sparse checkouts per matrix target.
---

# Git Sparse Checkout Cone CI Matrix

## Objective
Reduce runner disk consumption and checkout time by 80%+ in large monorepos by isolating checkouts strictly to the directory cone under test.

## Matrix Workflow
```yaml
jobs:
  test:
    strategy:
      matrix:
        package: [core, api, web]
    steps:
      - name: Sparse Checkout
        run: |
          git sparse-checkout set packages/${{ matrix.package }} packages/shared
```
