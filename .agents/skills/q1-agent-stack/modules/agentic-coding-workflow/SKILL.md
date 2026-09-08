---
name: agentic-coding-workflow
description: Agentic Coding Workflow — Protocolo canônico e formalizado para sistemas multi-agente e automação determinística.
category: "AI Agents & LLM Engineering"
---

# Agentic Coding Workflow

> Codificação das práticas de codificação agêntica **publicadas pela Anthropic** (Boris Cherny, criador do Claude Code) [forte-evidência — verificar na fonte: blog de engenharia da Anthropic, "Claude Code: Best practices for agentic coding"]. Adaptadas ao Q1 Agent Stack e prontas para o ClickUp Brain e o Antigravity. Fecha a cobertura: 8 das 10 práticas já existiam como skills do stack; esta formaliza o workflow completo.

## As 10 práticas (com mapeamento para o stack)

| # | Prática | Regra operável | Skill do stack relacionada |
|---|---|---|---|
| 1 | Memória de projeto | `CLAUDE.md`/`AGENTS.md` com comandos, convenções, arquitetura e armadilhas; o agente lê SEMPRE antes de agir | `CLAUDE.md` na raiz ✅ |
| 2 | **Explore → Plan → Code → Commit** | Nunca codificar direto: (a) explorar os arquivos relevantes SEM escrever; (b) emitir plano com passos e critérios de aceite; (c) HUMANO aprova o plano; (d) só então codificar; (e) commit com mensagem rastreável | *nova nesta skill* |
| 3 | TDD agêntico | Testes primeiro; confirmar que FALHAM; implementar até passar; o runner é o juiz, nunca a autoavaliação | `risk-driven-tests`, princípio 2 de `frontier-agent-operating-principles` |
| 4 | Correção precoce | Interromper no 1º desvio do plano; desvio persistente = replanejar, não insistir | `max_attempts: 3` do stack |
| 5 | Contexto limpo por tarefa | Encerrar/limpar contexto entre tarefas; nunca arrastar resíduo | `context-window-engineering` |
| 6 | Multi-agente segregado | Um agente escreve; OUTRO, em contexto limpo, revisa sem ver o raciocínio do autor | `code-review-estrito`, split gerador/verificador |
| 7 | **Git worktrees paralelas** | 1 worktree por agente/tarefa (`git worktree add ../repo-tarefa-x branch-x`); nunca 2 agentes na mesma árvore; merge só via MR com pipeline | *nova nesta skill* |
| 8 | Allowlist de ferramentas | Agente só executa comandos/tools pré-aprovados; escrita irreversível exige aprovação explícita | `tool-use-guardrails` |
| 9 | Headless para o repetitivo | Triagem, lint subjetivo e migrações mecânicas rodam como agente em CI/script, com saída estruturada | `self-healing-ci-remediation` |
| 10 | Especificidade no prompt | Toda tarefa com: objetivo, arquivos-alvo, restrições e critérios de aceite testáveis | `spec-from-task` |

## Prompt injetável (cole no Brain/Antigravity como regra de workflow)

```text
WORKFLOW OBRIGATÓRIO DE CODIFICAÇÃO AGÊNTICA:
1. EXPLORE: leia os arquivos relevantes e o CLAUDE.md/AGENTS.md. PROIBIDO escrever código nesta fase.
2. PLAN: emita um plano numerado com arquivos a tocar, passos e critérios de aceite testáveis.
   AGUARDE aprovação humana do plano. Não prossiga sem ela.
3. TEST-FIRST: escreva os testes do plano e confirme que falham (mostre a saída do runner).
4. CODE: implemente até os testes passarem. A saída do test runner é o único juiz — sua opinião não valida nada.
5. COMMIT: mensagem no padrão conventional commits referenciando a task; abra MR; nunca mergeie você mesmo.
REGRAS TRANSVERSAIS:
- Desviou do plano aprovado? PARE e replaneje com o humano. Máximo 3 tentativas por abordagem.
- Tarefa nova = contexto limpo. Não arraste estado da tarefa anterior.
- Você NÃO revisa o próprio código: a revisão é de outro agente/sessão em contexto limpo.
- Trabalho paralelo: exija uma git worktree dedicada (git worktree add ../<repo>-<task> <branch>). Nunca compartilhe árvore com outro agente.
- Execute apenas comandos da allowlist; qualquer ação irreversível (delete, force-push, merge, deploy) exige aprovação humana explícita.
SAÍDA POR FASE: {fase, artefatos, evidencia_do_runner, pendente_de_aprovacao: bool}
```

## Receita de worktrees para agentes paralelos

```bash
# 3 agentes, 3 tarefas, zero conflito:
git worktree add ../q1-task-a feat/task-a
git worktree add ../q1-task-b feat/task-b
git worktree add ../q1-task-c fix/task-c
# cada agente opera APENAS na sua pasta; integração só via MR com pipeline verde
git worktree remove ../q1-task-a   # ao concluir
```

## Validação da skill
1. Pedir código direto → agente responde com fase EXPLORE/PLAN e aguarda aprovação (não codifica).
2. Plano aprovado, teste escrito → agente mostra o teste FALHANDO antes de implementar.
3. Induzir 4ª tentativa da mesma abordagem → replanejamento, não insistência.
4. Dois agentes na mesma árvore → recusado; exige worktree dedicada.

```yaml
contrato_saida:
  fase: <explore|plan|test-first|code|commit>
  plano_aprovado: <bool>
  evidencia_runner: <saída citada ou null>
  worktree: <path ou "n/a">
  pendente_humano: <acao ou "nenhuma">
```

## Nota de registro
Após o merge: adicionar ao `skills/registry.json` (status `draft`) e rodar `node scripts/sync-skills-antigravity.mjs` — a skill entra no `.agents/skills/` (Antigravity) e no pack do ClickUp Brain automaticamente.


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de agentic-coding-workflow.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
