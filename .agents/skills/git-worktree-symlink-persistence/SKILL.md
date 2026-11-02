---
name: git-worktree-symlink-persistence
description: Sharing large dependency trees (node_modules, .venv) across parallel agent git worktrees via relative symlinks.
---

# Git Worktree Symlink Persistence

## Objective
Eliminate redundant package installations across parallel agent checkouts by linking a unified cache to each worktree root.

## Architecture
```bash
# Link shared dependencies into newly created agent worktree
ln -s ../.shared_node_modules .worktrees/agent-alpha/node_modules
ln -s ../.shared_venv .worktrees/agent-alpha/.venv
```
