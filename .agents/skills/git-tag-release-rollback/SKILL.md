---
name: git-tag-release-rollback
description: Heuristic methodology for safely decommissioning compromised release tags and publishing hotfix patch versions.
---

# Git Tag Release Rollback

## Objective
Safely handle broken or security-vulnerable releases without breaking downstream package lockfiles.

## Protocol
1. **Never Silently Move Tags**: Mutating published tags breaks downstream integrity hashes.
2. **Yank or Deprecate**: Mark the version as yanked in package registry metadata.
3. **Publish Patch Release Immediately**: Bump patch version (`v2.1.1`) containing targeted fix.
