---
name: git-sparse-checkout-cone-validation
description: Integrity verification pattern ensuring no required module dependencies are severed by sparse-checkouts.
---

# Git Sparse Checkout Cone Validation

## Objective
Prevent import errors and missing symbol crashes by validating that all internal dependency paths exist in the sparse cone.

## Verification Protocol
1. Run static import scanner over active sparse directories:
   `python3 -m unittest discover ...`
2. Check for missing module exceptions (`ModuleNotFoundError`).
3. Expand sparse cone automatically if internal cross-package dependencies are detected:
   `git sparse-checkout add <missing_package_dir>`
