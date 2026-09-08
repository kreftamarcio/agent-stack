---
name: brain-ensemble-maximizer
description: Brain Ensemble Maximizer — Protocolo canônico e formalizado para sistemas multi-agente e automação determinística.
category: "AI Agents & LLM Engineering"
---

# Brain Ensemble Maximizer

> Skill de orquestração para o Q1 Brain superar qualquer modelo único de fronteira. Tese central, verificável por eval: **um ensemble bem orquestrado de modelos medianos supera um modelo de fronteira isolado** na maioria das tarefas de engenharia. Curadoria de técnicas estabelecidas e pesquisáveis (best-of-N, verifier models, cascades, self-consistency, routing, debate) — sem scraping, sem proveniência fabricada. Integra com `model-router`, `multi-agent-orchestrator`, `llm-as-judge-calibrated` e `eval-harness-golden`.

## 1. Matriz de roteamento (a decisão mais barata é não usar o modelo caro)

| Classe de tarefa | Estratégia | Custo relativo |
|---|---|---|
| Extração/formatação determinística | Modelo pequeno + schema estrito | 1x |
| Codificação rotineira | Modelo médio + testes como juiz | 3x |
| Raciocínio crítico / arquitetura | Cascata com escalação (§3) | 5-15x |
| Decisão irreversível / segurança | Ensemble completo (§2+§4+§5) + aprovação humana | 20x+ |

Regra: classificar ANTES de gerar. Roteador errado para cima desperdiça dinheiro; para baixo, produz lixo confiante.

## 2. Split gerador/verificador (nunca o mesmo contexto)

1. **Gerador** produz a solução com contexto de implementação.
2. **Verificador** (modelo/família diferente OU contexto limpo) audita contra critérios explícitos, sem ver o raciocínio do gerador — só o artefato.
3. Desacordo ⇒ 3ª opinião ou escalação; nunca desempate pelo próprio gerador.

É a separação implementação/auditoria do stack aplicada a modelos: verificar é mais fácil que gerar, então um verificador mediano pega erros de um gerador superior.

## 3. Cascata com escalação (frontier só quando necessário)

```
modelo_rapido → [autoavaliação com critérios + confiança] → confianca >= limiar? entrega
                                                        → abaixo? escala para modelo_forte
modelo_forte → mesmo gate → abaixo de novo? ensemble best-of-N (§4)
```
Regras: limiar calibrado por `eval-harness-golden` (não por intuição); máximo 2 escalações (`max_attempts: 3` total); registrar em qual degrau cada tarefa resolveu — esse log é o dataset que otimiza a matriz §1.

## 4. Best-of-N com juiz calibrado

1. Gerar N=3-5 candidatos (temperatura 0.7-1.0, seeds distintos).
2. Julgar com `llm-as-judge-calibrated` (rúbrica por critério, dupla passagem A/B-B/A, juiz ≠ gerador).
3. Para código: o juiz supremo é executável — rodar testes em todos os candidatos; score de juiz só desempata entre os que passam.

Anti-padrão: best-of-N sem juiz calibrado = escolher o mais verboso.

## 5. Self-consistency e debate (para raciocínio, não para tudo)

- **Self-consistency**: N amostras independentes; consenso = resposta; divergência = reportar incerteza (nunca escolher em silêncio). Usar em: cálculo, lógica, diagnóstico.
- **Debate estruturado**: 2 agentes defendem posições opostas por 2 rodadas; juiz decide citando os argumentos. Usar em: decisões de arquitetura, trade-offs. Não usar em: tarefas factuais simples (só encarece).

## 6. Orçamento e circuit breakers do ensemble

- Orçamento por tarefa em tokens/US$ declarado ANTES da execução; estourou ⇒ entrega o melhor candidato atual com flag `orcamento_esgotado`.
- Toda chamada registrada: modelo, degrau, custo, veredicto — sem telemetria, o ensemble é fé.
- Fail-closed: falha de um membro não vira resposta improvisada de outro fora do fluxo.

## 7. O gate final é sempre o eval

Nenhuma configuração de ensemble (N, limiares, roteamento) muda sem passar pelo `eval-harness-golden`: baseline → mudança → gate de regressão. “Parece melhor” não é evidência.

## Validação da skill
1. Tarefa trivial roteada para ensemble caro → falha de roteamento (deve ir ao degrau 1).
2. Gerador e verificador no mesmo contexto → inválido (viola §2).
3. Best-of-N escolhido sem juiz calibrado ou testes → inválido.
4. Mudança de limiar adotada sem baseline de eval → inválida (viola §7).

```yaml
contrato_saida:
  rota: {classe, degrau_resolvido, escalacoes: n}
  candidatos: {gerados: n, aprovados_em_teste: n, escolhido_por: <testes|juiz|consenso>}
  custo: {tokens, orcamento_esgotado: bool}
  incerteza_reportada: <bool + motivo>
```

## Nota de registro
Após o merge: adicionar ao `skills/registry.json` (status `draft`) e rodar `node scripts/sync-skills-antigravity.mjs`.


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de brain-ensemble-maximizer.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
