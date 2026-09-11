---
name: llm-observability-tracing
description: Observabilidade e tracing detalhado para sistemas de agentes e LLM com IDs de correlação, métricas e auditoria.
category: "AI Agents & LLM Engineering"
---

# LLM Observability & Tracing

> Observabilidade específica para sistemas com LLM/agentes: sem trace, todo debug é arqueologia. Complementa `agent-telemetry` (pacote) e os golden signals do `global-engineering-canon`, com as dimensões que só existem em sistemas estocásticos.

## O que rastrear (por chamada, sempre)

| Dimensão | Campos mínimos |
|---|---|
| Identidade | trace_id, span_id, parent_span (cadeia agente→subagente→tool) |
| Modelo | provider, modelo, versão/data, temperatura, seed |
| Custo | tokens_in, tokens_out, custo_estimado, latência_ms, cache_hit |
| Conteúdo | hash do prompt (não o prompt cru se houver PII), hash da resposta |
| Qualidade | veredicto de guardrails, abstenção, escalações, retries usados |

## Regras
1. **Trace é replayável**: com trace_id deve ser possível reconstruir a cadeia inteira de decisões (integra com `agent-replay`). Evento sem trace_id é evento perdido.
2. **Prompt-hash, não prompt-cru** nos logs quando houver dado sensível (integra `pii-guard-lgpd`); o prompt completo vai para store com acesso controlado.
3. **Custo por decisão, não por chamada**: agregue spans por tarefa; a métrica que importa é "quanto custou resolver X", não "quanto custou a chamada 47".
4. **Alertas nos 4 sinais adaptados**: latência p95 por degrau da cascata; taxa de abstenção (subiu = fontes ruins); taxa de retry (subiu = prompt/modelo degradou); custo/tarefa (subiu sem tráfego = vazamento de contexto).
5. **Amostragem honesta**: 100% dos erros e abstenções, amostra dos sucessos.

## Validação da skill
1. Chamada sem trace_id → rejeitada pelo coletor.
2. Log com prompt cru contendo PII → bloqueado; hash aceito.
3. Dado trace_id de tarefa multi-agente → cadeia completa reconstruída (spans pai-filho íntegros).
4. Custo/tarefa calculado diverge da soma dos spans → falha de agregação detectada.

```yaml
contrato_saida:
  trace_id: <id>
  spans: <n>
  custo_tarefa: {tokens, usd_estimado}
  sinais: {latencia_p95_ms, abstencao_pct, retry_pct}
  replayavel: <bool>
```

## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa exigir auditoria de spans, rastreamento de execuções de agentes ou telemetria de LLMs.
- Utilize sempre que for necessário registrar IDs de trace e avaliar latência, tokens consumidos ou taxas de retry.

