---
name: evidence-first-verification
description: Non-negotiable evidence-first protocol requiring reproducible terminal receipts before claiming completion.
---

# Evidence-First Verification

## Objective
Eliminate self-deception and false-positive completion reports by requiring cryptographic or execution evidence for every claim.

## Verification Protocol
1. **Never Assume**: Never claim a test passes without executing it in the terminal.
2. **Terminal Receipt**: Include exit codes and standard output snippets in status reports.
3. **Clean Workspace Check**: Verify `git status` reports zero unintended modifications.
