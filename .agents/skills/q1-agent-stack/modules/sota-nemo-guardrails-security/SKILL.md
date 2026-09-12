---
name: sota-nemo-guardrails-security
description: Sistema de blindagem semântica com NeMo Guardrails para prevenção de jailbreaks, injeção de prompt, vazamento de PII e alucinações.
license: MIT
---

# SOTA NeMo Guardrails Security

## Trilhas de Proteção (Rails)
1. **Input Rails:** Filtro de entrada para detecção de injeções de prompt, ataques adversariais e intenções tóxicas.
2. **Dialog Rails:** Condução determinística do fluxo conversacional usando linguagem Colang.
3. **Retrieval Rails:** Validação de chunks recuperados no RAG contra envenenamento de dados.
4. **Output Rails:** Verificação de integridade factual, máscara de PII/dados sensíveis e contenção de alucinações.

```yaml
# config.yml
models:
  - type: main
    engine: openai
    model: gpt-4o

rails:
  input:
    flows:
      - check jailbreak
      - mask sensitive pii
```

## Limitações & Quando Não Usar
- Adiciona latência síncrona por requisição (requer chamadas auxiliares a modelos de moderação rápidos como Llama Guard).
