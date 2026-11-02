---
name: git-worktree-multi-agent-symlink-isolation
description: Eliminates symlink race conditions and shared lock file clobbering across parallel agent worktrees.
---

# Git Worktree Multi-Agent Symlink Isolation

## Objective
Prevents parallel agent workers from overwriting each other's lockfiles or temporary files when referencing shared dependency directories.

## Isolation Rules
1. Never symlink mutable directories (`tmp/`, `.pytest_cache/`, `build/`).
2. Only symlink immutable package store paths (`node_modules/.pnpm`, `.venv/lib`).
