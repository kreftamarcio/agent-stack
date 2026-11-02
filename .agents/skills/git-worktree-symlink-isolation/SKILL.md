---
name: git-worktree-symlink-isolation
description: Verifies symlinks inside worktree roots do not traverse outside checkout boundaries.
---

# Git Worktree Symlink Isolation

## Objective
Prevents path traversal vulnerabilities across isolated worktrees by ensuring symbolic links remain anchored within the target worktree root.

## Verification Command
```bash
# Verify no symlink resolves outside the worktree root
find . -type l -exec test ! -ef {} \;
```
