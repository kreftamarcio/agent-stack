---
name: adversarial-prompt-canary-token
description: Cryptographic canary token insertion and output stream interception to detect system prompt leakage.
---

# Adversarial Prompt Canary Token

## Objective
Instantly detect and terminate prompt extraction attacks by embedding high-entropy honeytokens within confidential system instructions.

## Detection Mechanism
If completion stream contains the canary digest `CANARY-7F9B-UUID`, immediately sever the connection and log a security breach event.
