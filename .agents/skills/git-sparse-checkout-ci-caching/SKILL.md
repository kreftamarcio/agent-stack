---
name: git-sparse-checkout-ci-caching
description: Cache persistence and restoration patterns for git sparse-checkout trees in GitHub Actions CI runners.
---

# Git Sparse Checkout CI Caching

## Objective
Accelerate CI runner initialization times by caching initialized cone-mode repository state across workflow jobs.

## Workflow Pattern
```yaml
- name: Restore Sparse Git Cache
  uses: actions/cache@v4
  with:
    path: .git
    key: sparse-git-${{ hashFiles('.git/info/sparse-checkout') }}
```
