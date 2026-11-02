---
name: git-filter-repo-history-sanitizer
description: High-speed historical repository scrubbing and secret purging using git-filter-repo.
---

# Git Filter-Repo History Sanitizer

## Objective
Safely and completely expunge accidentally committed API credentials or oversized binary blobs from full repository commit histories with zero integrity corruptions.

## Execution Pattern
```bash
# Purge secret tokens matching pattern across all historical commits
git-filter-repo --replace-text <(echo "AIzaSy[A-Za-z0-9_-]{33}==>REDACTED")
# Force push rewritten refs cleanly
git push origin --force --all
```
