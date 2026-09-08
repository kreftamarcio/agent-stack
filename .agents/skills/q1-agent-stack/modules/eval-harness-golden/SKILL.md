---
name: eval-harness-golden
description: Eval Harness Golden — Protocolo canônico e formalizado para sistemas multi-agente e automação determinística.
category: "AI Agents & LLM Engineering"
---

# Eval Harness Golden

> Skill de avaliação sistemática de agentes/prompts com golden datasets. Generaliza o padrão `evals/golden` do `multi-agent-orchestrator` para todo o stack. Sem eval, toda melhoria é anedota.

## Estrutura de um golden dataset

```yaml
# evals/golden/<capacidade>.yaml
capacidade: <ex.: extracao-de-causa-raiz>
versao: <semver do dataset>
casos:
  - id: <slug>
    input: <entrada exata>
    esperado: <saída de referência ou critérios>
    tipo: <exato | criterio | julgamento>
    peso: <1-3>
    adversarial: <bool>
```

## Regras do harness
1. **Baseline antes de mudar**: nenhuma alteração de prompt/modelo/skill sem rodar o baseline primeiro.
2. **Composição mínima do dataset**: ≥20 casos por capacidade, sendo ≥30% edge cases e ≥20% adversariais.
3. **Três tipos de verificação**: `exato` (match determinístico), `criterio` (checklist programática), `julgamento` (LLM-as-judge calibrado — ver skill `llm-as-judge-calibrated`).
4. **Gate de regressão**: mudança só é aceita se score ≥ baseline em todos os grupos de peso 3, e média geral não cair >2%.
5. **Contaminação**: casos golden nunca entram em prompts de produção/fine-tuning; manter split estrito.
6. **Versionamento**: dataset é versionado; resultado sempre referencia versao do dataset + hash do prompt/config avaliado.

## Procedimento
1. Definir a capacidade e escrever os casos ANTES de otimizar.
2. Rodar baseline (3 repetições; reportar média e variância).
3. Aplicar a mudança; rodar de novo nas mesmas condições.
4. Emitir relatório comparativo; decisão pelo gate de regressão, não por impressão.

## Validação da skill
- Dataset com <20 casos ou sem adversariais → inválido.
- Relatório sem baseline → inválido.
- Score não reprodutível (variância >10% entre repetições) → investigar antes de concluir.

```yaml
contrato_saida:
  dataset: {capacidade, versao, n_casos, pct_adversarial}
  baseline: {media, variancia}
  candidato: {media, variancia}
  gate_regressao: <aprovado | reprovado>
  decisao: <adotar | descartar | investigar>
```


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de eval-harness-golden.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
