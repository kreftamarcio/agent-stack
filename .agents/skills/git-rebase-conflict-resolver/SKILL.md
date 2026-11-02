---
name: git-rebase-conflict-resolver
description: Heuristic resolution patterns for git rebase conflicts across concurrent agent branches.
---

# Git Rebase Conflict Resolver

## Objective
Safely resolve textual and structural git merge conflicts without losing upstream master changes or overwriting feature branch logic.

## Safety Protocol
1. **Preserve Both Intention Sets**: Carefully inspect `<<<<<<< HEAD` and `>>>>>>> branch`.
2. **Never Force Overwrite**: Do not use `--ours` or `--theirs` blindly on semantic code.
3. **Run CI Post-Resolution**: Re-execute the complete test suite before running `git rebase --continue`.
