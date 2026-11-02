---
name: autonomous-git-tag-publisher
description: Cryptographically signed git tag publication and automated release triggering.
---

# Autonomous Git Tag Publisher

## Objective
Safely push annotated and signed tags to origin repositories, activating release pipelines without human intervention.

## Execution Steps
1. Verify HEAD commit is present on `origin/main`.
2. Generate GPG/SSH signed annotated tag (`git tag -s v1.2.0 -m "Release v1.2.0"`).
3. Push tag explicitly (`git push origin v1.2.0`).
4. Validate GitHub Release creation via `gh release view`.
