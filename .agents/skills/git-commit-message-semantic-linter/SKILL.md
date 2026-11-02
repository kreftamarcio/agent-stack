---
name: git-commit-message-semantic-linter
description: Automated pre-commit linting enforcing Conventional Commits v1.0 specifications and Co-authored-by trailers.
---

# Git Commit Message Semantic Linter

## Objective
Enforce atomic, parseable git commit histories across autonomous agent PRs to power automated release notes and semantic versioning.

## Regex Pattern
```regex
^(feat|fix|docs|style|refactor|perf|test|build|ci|chore)(\([a-z0-9_-]+\))?: .{1,72}$
```
