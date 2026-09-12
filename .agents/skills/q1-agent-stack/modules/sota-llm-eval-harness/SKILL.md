---
name: sota-llm-eval-harness
description: Framework rigoroso de avaliação automatizada de LLMs em CI/CD utilizando DeepEval, Ragas e Promptfoo para fidelidade, relevância e segurança.
license: MIT
---

# SOTA LLM Eval Harness

## Dimensões de Avaliação Contínua
1. **Faithfulness (Fidelidade):** O output gerado é estritamente fundamentado no contexto recuperado (Anti-Alucinação).
2. **Answer Relevancy (Relevância):** A resposta endereça a intenção direta do usuário sem prolixidade.
3. **Hallucination Metric:** Detecção formal de contradições factuais via NLI (Natural Language Inference).
4. **Red-Teaming & Jailbreaks:** Teste automatizado contra injeções de prompt indiretas e evasões de segurança via Promptfoo.

```bash
# Execução da suíte de evals em pipeline CI
deepeval test run test_rag_pipeline.py
promptfoo eval -c promptfooconfig.yaml
```

## Limitações & Quando Não Usar
- Evite métricas LLM-as-a-judge não calibradas em modelos pequenos (<= 8B) devido a bias de posição e concordância excessiva.
