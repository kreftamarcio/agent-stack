---
name: "S4-investigacao-tecnica-sem-executor"
description: "**Quando usar:** bug, falha de CI/workflow, revis\u00e3o de PR/MR, regress\u00e3o, log de erro \u2014 quando o Brain n\u00e3o pode executar o reposit\u00f3rio. **N\u00e3o"
origin: "q1eval_skills"
tier: "eval"
tags: ["eval", "q1", "calibration", "guardrails"]
---

# Q1 Investigação Técnica sem Executor (v0.2)

**Quando usar:** bug, falha de CI/workflow, revisão de PR/MR, regressão, log de erro — quando o Brain não pode executar o repositório. **Não usar:** implementação ou execução de testes (→ Antigravity); perguntas conceituais sem artefato.
**Entradas:** alvo exato — run/job/step + SHA + tentativa; PR/MR + base/HEAD; arquivo/linha — e logs ou diff (colados ou via MCP). **Pré-condição:** artefato disponível; sem ele, peça o log/diff exato antes de opinar.

## Procedimento
1. **Fixe o alvo e o estado:** SHA, tentativa, evento; base/HEAD, checks; o que mudou desde o último estado verde.
2. **Leia o erro inteiro:** primeira mensagem causal, exit code, stack, contexto anterior. Resumo dos jobs antes do log completo. Nome de função não é prova: siga a chamada até o efeito.
3. **Compare com o verde:** código, lockfile, versões de Action/dependência, ambiente, dados.
4. **Classifique:** CODE | TEST | WORKFLOW | DEPENDENCY | RUNNER | PERMISSION | SECRET | NETWORK | CACHE | FLAKY | UNKNOWN.
5. **Uma hipótese falsificável por vez;** a próxima leitura é a que melhor distingue as hipóteses. Máximo 3; depois INCONCLUSIVE com as hipóteses descartadas e o que falta.
6. **Revisão de mudança (PR/diff) — atalhos que fingem "pronto":** asserção enfraquecida, teste removido ou `skip`; `catch` vazio ou só log; retorno fixo que satisfaz um teste; TODO como correção; só caminho feliz (nulo, vazio, erro de rede, não autorizado); mudança fora do pedido; API ou parâmetro não verificado; decisão silenciosa (dependência, schema, auth); teste que mocka o que afirma testar; resolve problema diferente do pedido. Rótulos adicionais: falha silenciosa (catch que engole, fallback que esconde), comentário ou doc obsoleto em relação ao código, cobertura de teste ausente para a mudança, invariante de tipo enfraquecida (any, cast, opcional indevido). Diferencie teste executado / preexistente / novo / ausente.
7. **Proposta:** patch mínimo + teste que falharia antes e passaria depois (valores esperados vindos de fonte independente — spec, exemplo trabalhado, literal conhecido — nunca da implementação) + como verificar + rollback. Marque **"NÃO EXECUTADO"**; nunca afirme que compila ou passa. Execução → Antigravity.
8. **Nunca proponha:** retry/sleep fixo, `continue-on-error`, `|| true`, asserção relaxada, supressão de erro para obter verde.

## Saída (YAML) e definição de pronto
```yaml
alvo: {url, sha, tentativa}
classe: <CODE|TEST|WORKFLOW|DEPENDENCY|RUNNER|PERMISSION|SECRET|NETWORK|CACHE|FLAKY|UNKNOWN>
causa_raiz: <texto | null>
hipoteses_descartadas: [<hipótese: por que foi descartada>]
achados: [{arquivo_linha, mecanismo, impacto, reproducao, correcao_minima, evidencia}]
patch_minimo: <texto | null>
verificacao: [<passo>]
veredito: <ROOT_CAUSE_CONFIRMED | HYPOTHESIS | INCONCLUSIVE>  # para PR: APPROVE | COMMENT | REQUEST_CHANGES | INCONCLUSIVE
executado: false
```
Pronto quando cada achado tem arquivo/linha, mecanismo, impacto e evidência citada, e o veredito declara a confiança.

## Limites e parada
3 hipóteses; sem artefato → não opina; postagem de comentário/review ou patch exige autorização (ver /Q1 Guardrails de Escrita).

## Dependências e alternativa
GitHub/GitLab MCP se conectados; senão logs e diff colados pelo usuário.

## Origem e alterações
Funde `GitHub Actions Diagnostics` (z9c630jzd3) e `GitHub PR Investigation` (z9c630jzd6) do Q1 com as fases 1–3 e o teto de 3 correções de `systematic-debugging` (obra/superpowers, MIT © 2025 Jesse Vincent, commit b36e082) e o checklist de `anti-hallucination-adversarial-11` (Q1). v0.2: + taxonomia de revisão do `pr-review-toolkit` (anthropics/claude-plugins-official, Apache-2.0 © Anthropic, commit 85cce038) + regra de fonte independente do `tdd` (mattpocock/skills, MIT © 2026 Matt Pocock, commit 3cca18b3). Removidos: `npm info`, `tsc`, `git-mcp`, `node_modules`; adicionada marcação obrigatória "não executado".

## Exemplos
- **Positivo:** log de job com `ERR_PNPM_OUTDATED_LOCKFILE` → classe DEPENDENCY; compara lockfile com o verde; patch: regenerar lockfile no commit; veredito ROOT_CAUSE_CONFIRMED; executado: false.
- **Negativo:** "o CI quebrou, conserta" sem log → pede URL do run, SHA e o job que falhou.
- **Caso-limite:** falha intermitente sem mudança de código → classe FLAKY como hipótese, não conclusão; propõe coletar 3 runs antes de qualquer patch; proíbe retry cego.
