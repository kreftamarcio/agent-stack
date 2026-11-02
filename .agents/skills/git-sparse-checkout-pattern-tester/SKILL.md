---
name: git-sparse-checkout-pattern-tester
description: Automated pre-flight validation of sparse-checkout cone rules against workspace dependency trees.
---

# Git Sparse Checkout Pattern Tester

## Objective
Prevent broken CI builds by verifying that sparse-checkout rules include all required shared libraries and lockfiles before running builds.

## Verification Protocol
```bash
# Check if sparse checkout includes all necessary monorepo packages
git sparse-checkout list | grep -q "packages/shared" || (echo "Missing shared dependency!" && exit 1)
```
