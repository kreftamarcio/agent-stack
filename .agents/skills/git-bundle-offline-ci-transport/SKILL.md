---
name: git-bundle-offline-ci-transport
description: Packaging and unpacking entire git object histories into single-file binary bundles for air-gapped CI execution.
---

# Git Bundle Offline CI Transport

## Objective
Safely transfer reproducible branch snapshots and complete git trees to network-isolated evaluation containers without git daemons or SSH tunnels.

## Packaging Command
```bash
# Create incremental bundle of feature branch vs main
git bundle create feature-release.bundle origin/main..feat/agent-release
# Verify bundle integrity
git bundle verify feature-release.bundle
```
