---
name: agentic-rollback-checkpoints
description: Checkpointing and state snapshot patterns before executing high-risk file mutations.
---

# Agentic Rollback Checkpoints

## Objective
Enable instant and lossless state restoration when an agent exploration branch leads to a test failure or broken build.

## Snapshot Strategy
1. Create lightweight git stash or temporary commit:
   `git stash create "pre-refactor-checkpoint"`
2. If tests fail after 3 self-healing attempts, reset immediately:
   `git reset --hard HEAD`
3. Never leave working trees in an uncompilable state.
