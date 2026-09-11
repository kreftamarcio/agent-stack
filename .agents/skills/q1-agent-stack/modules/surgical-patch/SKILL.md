---
name: surgical-patch
description: Fix bugs and small behavior changes at the narrowest responsible layer. Use when regression proof, preserved surrounding behavior, and task-relevant tests matter.
category: "Evals, Testing & Quality"
---

# Surgical patch

Reproduce failure first when economical; otherwise capture strongest available evidence.

- Trace symptom to responsible mechanism.
- Change narrowest layer that owns incorrect behavior.
- Preserve unrelated behavior and user changes.
- Avoid cleanup, renaming, and abstraction outside fix.
- Add only regression proof relevant to task.

Run focused proof plus nearest affected gate. Stop when failure is fixed and regression proof passes.


## Quando Usar (Triggers de Ativação)
- Ative esta skill quando houver demandas relacionadas a **surgical-patch** (domínio: quality).
- Execução de procedimentos técnicos e automações especializadas (juliusbrussee).
- Integração com ClickUp Brain sob contratos determinísticos Zod.
