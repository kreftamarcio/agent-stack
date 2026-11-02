---
name: git-tag-release-changelog
description: Automated synthesis of structured markdown release notes directly from git tag diffs.
---

# Git Tag Release Changelog

## Objective
Generate release notes by querying commit messages between adjacent release tags:
`git log v1.0.0..v1.1.0 --oneline`

## Categories
- 🚀 **Features**: Commits starting with `feat:`.
- 🐛 **Bug Fixes**: Commits starting with `fix:`.
- ⚡ **Performance**: Commits starting with `perf:`.
- 📚 **Documentation**: Commits starting with `docs:`.
