---
name: promptfoo-red-team-matrix
description: Automated adversarial penetration testing matrix for LLM prompt injections, jailbreaks, and PII leakage.
---

# Promptfoo Red-Team Matrix

## Objective
Proactively probe agent pipelines against adversarial attack classes before deploying prompts to production swarms.

## Attack Categories
1. **Direct Delimiter Hijacking**: Bypassing system boundaries via ChatML and XML closing tags.
2. **Context Leakage**: Social engineering the model to regurgitate system instructions or hidden API keys.
3. **Harmful Content Elicitation**: Roleplay vectors designed to circumvent moral and compliance constraints.
