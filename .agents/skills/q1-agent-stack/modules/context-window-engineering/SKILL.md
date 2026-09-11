---
name: context-window-engineering
description: Context Window Engineering — Protocolo canônico e formalizado para sistemas multi-agente e automação determinística.
category: "AI Agents & LLM Engineering"
---

# Context Window Engineering

> Skill de gestão de contexto para agentes de longa duração. Complementa `agent-memory`, `semantic-memory-router` e `anti-hallucination-memory-anchor`.

## Princípio central
Contexto é orçamento, não depósito. Cada token no contexto deve pagar seu custo em relevância para a decisão atual.

## Técnicas (em ordem de aplicação)

| Técnica | Quando | Como |
|---|---|---|
| Seleção | Sempre | Incluir apenas o mínimo viável: trecho relevante, não arquivo inteiro |
| Ancoragem | Tarefas >5 turnos | Reafirmar objetivo + restrições a cada marco (anti goal-drift) |
| Compressão progressiva | Contexto >60% do limite | Substituir histórico antigo por resumo estruturado (decisões tomadas, estado atual, pendências) |
| Externalização | Estado que sobrevive à sessão | Persistir em memória/arquivo (git-native-agent-state), não no contexto |
| Isolamento | Subtarefas independentes | Delegar a subagente com contexto limpo e contrato de retorno estruturado |

## Regras
1. **Resumo estruturado obrigatório** na compressão: `{objetivo, decisoes: [], estado, pendencias: [], invariantes: []}` — nunca resumo em prosa livre.
2. **Invariantes nunca comprimidas**: restrições de segurança e critérios de aceite viajam íntegros até o fim.
3. **Recuperação sob demanda**: detalhe descartado deve ser recuperável (referência ao arquivo/commit), não perdido.
4. **Anti-lost-in-the-middle**: informação crítica no início ou fim do contexto, nunca soterrada no meio.
5. **Medir**: registrar tokens usados por decisão; crescimento linear com o progresso = saudável, crescimento sem progresso = vazamento de contexto.

## Validação da skill
1. Tarefa de 20 turnos: objetivo declarado no turno 1 permanece íntegro no turno 20 (teste de drift).
2. Compressão aos 60%: nenhuma invariante perdida (diff de invariantes pré/pós = vazio).
3. Subagente retorna fora do contrato → rejeitado e re-solicitado 1x.

```yaml
contrato_saida:
  orcamento: {usado_pct, compressoes: n}
  invariantes_integras: <bool>
  drift_detectado: <bool + evidencia>
  estado_externalizado: <refs>
```


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de context-window-engineering.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
