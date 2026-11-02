---
name: git-shallow-clone-ci-optimizations
description: High-speed git clone strategies using depth limits, blobless, and treeless clones in CI/CD runner workflows.
---

# Git Shallow Clone CI Optimizations

## Objective
Minimize git transfer time and runner disk usage in ephemeral CI/CD environments by omitting unneeded historical commits and tree objects.

## Clone Strategies Benchmark
- **Full Clone**: Fetches all commits, trees, and blobs ($100\%$ data).
- **Shallow (`--depth=1`)**: Fetches only the tip commit; ideal for single-commit builds.
- **Blobless (`--filter=blob:none`)**: Fetches commit graph and trees; downloads file contents on demand. Best balance for build + test.
- **Treeless (`--filter=tree:0`)**: Fetches only commits; trees fetched as directories are traversed.\n