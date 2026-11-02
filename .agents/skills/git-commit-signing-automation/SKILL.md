---
name: git-commit-signing-automation
description: Production-grade SSH and GPG commit signing setups for automated background bots and CI runners.
---

# Git Commit Signing Automation

## Objective
Establish cryptographically verified commit provenance (`Verified` badge) across automated agent pull requests without human interactive passphrase prompts.

## Key Configuration
```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
```
