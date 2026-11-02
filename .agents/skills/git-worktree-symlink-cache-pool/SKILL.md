---
name: git-worktree-symlink-cache-pool
description: Shared package and dependency cache pools across parallel worktrees via read-only symlinks.
---

# Git Worktree Symlink Cache Pool

## Objective
Accelerates build and test phases across parallel agent worktrees by establishing shared read-only cache directories for dependencies (`node_modules`, `.venv`, `.pytest_cache`).

## Symlink Topology
```bash
# Link shared dependency cache into new worktree root
ln -s ~/.cache/shared-venv-pool <worktree-path>/.venv
```
