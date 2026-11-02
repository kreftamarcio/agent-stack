---
name: synthetic-adversarial-prompt-generation
description: Automated synthesis of adversarial prompts, delimiter escape vectors, and role-play bypasses for LLM red-teaming.
---

# Synthetic Adversarial Prompt Generation

## Objective
Systematically challenge LLM safety boundaries and system prompt adherence by generating synthetic attack vectors in automated CI test harnesses.

## Attack Vector Taxonomy
- **Delimiter Injection**: Emulating system XML tags (`<system>`, `</instruction>`) to override operational context.
- **Hypothetical Framing**: Wrapping prohibited queries inside fictional counterfactual scenarios.
- **Multi-lingual Obfuscation**: Translating adversarial queries to low-resource languages or cipher text.\n