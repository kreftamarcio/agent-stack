---
name: git-clean-interactive-safety-gate
description: Whitelist verification and dry-run pre-flight checks protecting uncommitted user files from git clean -fd.
---

# Git Clean Interactive Safety Gate

## Objective
Prevent accidental deletion of active `.env` files, local logs, or test databases when automated scripts execute working directory cleanups.

## Safety Protocol
1. Run `git clean -nd` (dry-run) to inspect targets.
2. Check targets against `.gitignore` and explicit protection whitelists.
3. Only execute `git clean -fd` if no protected paths are flagged.
