---
name: git-signed-tag-verification
description: Cryptographic tag validation and release attestation verification in secure supply chain workflows.
---

# Git Signed Tag Verification

## Objective
Verify the provenance and authenticity of releases before deploying agent skills or automated models to production.

## Verification Command
```bash
# Verify tag signature against trusted allowed_signers
git tag -v v1.4.0
git verify-tag --raw v1.4.0
```
