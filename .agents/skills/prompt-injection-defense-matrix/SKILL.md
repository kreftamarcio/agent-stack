---
name: prompt-injection-defense-matrix
description: Multi-layered defensive architecture against direct, indirect, and multimodal prompt injection vectors.
---

# Prompt Injection Defense Matrix

## Objective
Establish defense-in-depth protections safeguarding autonomous agent execution against adversarial context manipulation.

## Defensive Layers
1. **Perimeter Sanitization**: Strip known ChatML and instruction delimiters (`<|im_start|>`, `[INST]`).
2. **Context Cryptography**: Wrap dynamic untrusted user inputs in cryptographically random delimiters (`<<<DATA_HASH_7F8A>>>`).
3. **Privilege Separation**: Untrusted input analysis agents MUST NEVER have access to file write or bash execution tools.
