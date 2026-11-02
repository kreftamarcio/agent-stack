---
name: git-worktree-bare-repo-layout
description: High-throughput bare repository layout architecture enabling multi-agent worktrees without shared directory locks.
---

# Git Worktree Bare Repo Layout

## Objective
Structure automated multi-agent git workspaces using a hidden `.bare` repository core, isolating worktree checkout folders to prevent branch locking and index contention.

## Setup Pattern
```bash
git clone --bare git@github.com:org/repo.git .bare
echo "gitdir: ./.bare" > .git
git worktree add ./main main
git worktree add ./agent-feat-a feat/agent-a
```
