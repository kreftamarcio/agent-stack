---
name: "accidental-data-loss-prevention"
description: "|"
category: "Documents, Automation & Office"
score: 90.0
rank: 500
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# accidental-data-loss-prevention

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# Accidental Data Loss Prevention

> [!CAUTION]
>
> **STOP AND VERIFY**: Before running any command or tool that results in
> irreversible data loss, you **MUST** obtain explicit user consent.

## Mandatory Procedure

1.  **Halt Execution**: Do **not** execute the command.
2.  **Request Consent**: Explain clearly to the user:
    -   The **impact** of this deletion.
    -   **Why** you believe this is necessary.
    -   A request for their **explicit approval** to proceed.
3.  **Wait**: Only proceed if the user provides clear, affirmative consent in
    the conversation.
