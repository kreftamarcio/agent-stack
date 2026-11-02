---
name: git-submodule-detached-head-resolver
description: Automated re-anchoring of detached HEAD submodules onto tracking branches during package compilation.
---

# Git Submodule Detached HEAD Resolver

## Objective
Prevent silent commit loss when agent scripts commit bugfixes inside submodules that were initialized in detached HEAD states.

## Resolution Command
```bash
# Attach submodule to its configured remote tracking branch
git submodule foreach --recursive 'git checkout $(git config -f $toplevel/.gitmodules submodule.$name.branch || echo main)'
```
