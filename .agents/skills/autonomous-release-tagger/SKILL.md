---
name: autonomous-release-tagger
description: Automated semantic version calculation and changelog synthesis from conventional commits.
---

# Autonomous Release Tagger

## Objective
Parse git commit history according to SemVer rules (`fix:` -> patch, `feat:` -> minor, `BREAKING CHANGE:` -> major) and generate release tags automatically.

## Rules
- Auto-generate structured markdown changelogs categorizing features, fixes, and docs.
- Create cryptographically signed git tags (`git tag -s vX.Y.Z`).
- Update `package.json` or `pyproject.toml` version declarations in lockstep.
