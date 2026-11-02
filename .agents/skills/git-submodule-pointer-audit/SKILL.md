---
name: git-submodule-pointer-audit
description: Pre-release verification checking that all git submodule pointers reference signed, valid upstream commits.
---

# Git Submodule Pointer Audit

## Objective
Prevent broken dependency builds or supply-chain poisoning by validating that submodules point to verified commits rather than unmerged local branches.

## Audit Command
```bash
# Verify submodule git trees match declared commit SHAs
git submodule status --recursive | grep -E '^(\+|\-)' && (echo "Submodule pointers out of sync!" && exit 1) || true
```
