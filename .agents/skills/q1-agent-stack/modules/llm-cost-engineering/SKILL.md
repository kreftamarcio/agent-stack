---
name: llm-cost-engineering
description: Engenharia de custo para sistemas com LLM, roteamento por tarefa, prompt caching, poda de contexto e orçamento estrito.
category: "AI Agents & LLM Engineering"
---

# LLM Cost Engineering

> Engenharia de custo para sistemas com LLM: a diferença entre um agente viável e um agente falido é uma casa decimal no custo/tarefa. Operacionaliza o lado econômico do `brain-ensemble-maximizer` e do `context-window-engineering`.

## As 6 alavancas (em ordem de ROI típico)

| # | Alavanca | Regra operável |
|---|---|---|
| 1 | **Roteamento por tarefa** | A alavanca nº 1 é não usar o modelo caro (matriz do ensemble-maximizer); mede-se pela distribuição de tarefas por degrau |
| 2 | **Prompt caching** | Blocos estáticos (system, skills, docs) SEMPRE no início e byte-idênticos entre chamadas — prefixo estável = cache hit. Reordenar contexto quebra o cache |
| 3 | **Poda de contexto** | Cada token no prompt paga aluguel; mínimo viável por chamada (context-window-engineering) e saídas com `max_tokens` justo |
| 4 | **Batching** | Tarefas não interativas (triagem, classificação, evals) em lote/fila com desconto de batch quando o provider oferecer; nunca 1 chamada síncrona por item |
| 5 | **Saída estruturada curta** | Schema com enums e campos mínimos: JSON de 40 tokens supera prosa de 400 com a mesma informação |
| 6 | **Orçamento com corte** | Budget por tarefa declarado ANTES; estourou ⇒ entrega parcial com flag, nunca loop infinito de refinamento |

## Regras
1. **Custo/tarefa é a métrica-mãe** (não custo/chamada, não custo/token): vem do tracing (`llm-observability-tracing`).
2. **Toda otimização passa pelo eval**: redução de custo que derruba score no `eval-harness-golden` é regressão, não economia.
3. **Orçamento mensal por domínio** com alerta em 70% e corte automático de degraus caros em 90% (fail-safe: modelo pequeno continua).

## Validação da skill
1. Prompt com bloco estático após conteúdo dinâmico → reprovado (quebra cache).
2. Tarefa batch processável rodando síncrona item a item → reprovado.
3. Otimização de custo sem baseline de eval anexado → rejeitada (regra 2).
4. Budget estourado → entrega parcial com `orcamento_esgotado: true`, sem loop.

```yaml
contrato_saida:
  custo_tarefa: {antes, depois, delta_pct}
  cache_hit_pct: <n>
  score_eval: {antes, depois}
  veredicto: <economia_valida | regressao | neutro>
```

## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver otimização de custo, cálculo de budget ou prompt caching de modelos LLM.
- Utilize em fluxos com chamadas repetitivas onde seja necessário reduzir custos de tokens sem degradar qualidade.

