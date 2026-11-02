---
name: git-commit-signing-ssh-agent-forwarding
description: Automated SSH agent socket forwarding for verified commit signing inside ephemeral Docker containers.
---

# Git Commit Signing SSH Agent Forwarding

## Objective
Enable headless background agent containers to produce cryptographically signed commits without mounting private key files onto container disks.

## Container Run Pattern
```bash
docker run -it --rm \
  -v $SSH_AUTH_SOCK:/ssh-agent \
  -e SSH_AUTH_SOCK=/ssh-agent \
  agent-runner:latest
```
