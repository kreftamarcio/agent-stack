---
name: git-lfs-bandwidth-minimizer
description: Git LFS bandwidth quotas and storage optimization using selective smudge and smudgeless checkout filters.
---

# Git LFS Bandwidth Minimizer

## Objective
Prevent repository clones from exhausting GitHub LFS monthly bandwidth quotas by skipping binary downloads in CI steps that only test code.

## Execution Configuration
```bash
export GIT_LFS_SKIP_SMUDGE=1
git clone git@github.com:org/repo.git
# Pull only specific model weights when needed
git lfs pull --include="models/gemini_embed_v2.bin"
```
