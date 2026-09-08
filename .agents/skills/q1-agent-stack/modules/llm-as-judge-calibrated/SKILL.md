---
name: llm-as-judge-calibrated
description: LLM-as-Judge Calibrated — Protocolo canônico e formalizado para sistemas multi-agente e automação determinística.
category: "AI Agents & LLM Engineering"
---

# LLM-as-Judge Calibrated

> Skill de julgamento automatizado calibrado para avaliar saídas de agentes/prompts. Usada pelo `eval-harness-golden` no tipo `julgamento`. Um juiz não calibrado é só viés automatizado.

## Vieses conhecidos e mitigações obrigatórias

| Viés | Mitigação |
|---|---|
| Posição (prefere 1ª opção) | Avaliar A/B e B/A; divergiu = empate técnico |
| Verbosidade (prefere resposta longa) | Instrução explícita + normalizar por critério, não por extensão |
| Auto-preferência (prefere estilo do próprio modelo) | Juiz de família/modelo diferente do avaliado quando possível |
| Ancoragem em nota | Julgar critério a critério (binário/escala curta) antes de agregar |
| Leniência | Rúbrica com exemplos concretos de nota mínima e máxima |

## Rúbrica obrigatória (por avaliação)
```yaml
rubrica:
  criterios:
    - nome: <ex.: corretude-factual>
      definicao: <o que significa exatamente>
      escala: <binario | 1-3>
      exemplo_nota_minima: <caso concreto>
      exemplo_nota_maxima: <caso concreto>
  agregacao: <media ponderada declarada>
```

## Procedimento
1. Calibrar: rodar o juiz em 10 casos com julgamento humano conhecido; concordância <80% → revisar rúbrica antes de usar.
2. Julgar cego: juiz não vê qual sistema gerou cada resposta.
3. Exigir justificativa citando trecho da resposta ANTES da nota (nota sem evidência = descartada).
4. Dupla passagem em comparações (A/B e B/A).
5. Amostragem humana contínua: 10% dos julgamentos auditados por humano; concordância monitorada.

## Validação da skill
- Concordância juiz-humano ≥80% na calibração → válida.
- Inversão A/B muda >15% dos veredictos → inválida (viés de posição não mitigado).
- Notas sem justificativa citada → inválidas.

```yaml
contrato_saida:
  calibracao: {concordancia_humano_pct, n_casos}
  julgamento: [{criterio, nota, evidencia_citada}]
  agregado: <score>
  confiabilidade: <alta | media | baixa>
```


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de llm-as-judge-calibrated.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
