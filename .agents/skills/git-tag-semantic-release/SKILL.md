---
name: git-tag-semantic-release
description: Heuristic methodology for creating annotated git tags and publishing semantic release packages.
---

# Git Tag Semantic Release

## Objective
Enforce strict semantic versioning rules (`vMAJOR.MINOR.PATCH`) when publishing release milestones.

## Release Gate
1. Validate clean git status and zero uncommitted changes.
2. Generate GPG/SSH signed release tag:
   `git tag -s v2.1.0 -m "Release v2.1.0: Autonomous Pipeline Integration"`
3. Push tag to origin and trigger release workflow.
