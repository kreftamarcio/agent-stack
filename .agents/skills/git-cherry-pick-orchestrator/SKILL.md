---
name: git-cherry-pick-orchestrator
description: Autonomous cherry-picking and backporting of atomic bugfixes across release branches.
---

# Git Cherry Pick Orchestrator

## Objective
Safely port isolated bugfix commits from `main` to legacy maintenance branches without dragging in experimental features.

## Execution Rules
1. Verify commit is atomic and self-contained (affects only targeted bug).
2. Use `-x` flag to record original commit SHA in commit message:
   `git cherry-pick -x <commit_sha>`
3. Run verification test suite before pushing backport branch.
