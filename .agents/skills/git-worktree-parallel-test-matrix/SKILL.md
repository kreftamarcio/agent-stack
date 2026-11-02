---
name: git-worktree-parallel-test-matrix
description: Executing parallel cross-version test matrices across isolated git worktrees sharing a unified local repository.
---

# Git Worktree Parallel Test Matrix

## Objective
Run conflicting test environments (e.g., Python 3.10 vs 3.12, Node 20 vs 22) simultaneously on a single machine without git stash or branch switching.

## Execution Syntax
```bash
git worktree add -B test-py310 .worktrees/py310 HEAD
git worktree add -B test-py312 .worktrees/py312 HEAD
# Run suites in parallel background processes
(cd .worktrees/py310 && pytest) & (cd .worktrees/py312 && pytest) & wait
```
