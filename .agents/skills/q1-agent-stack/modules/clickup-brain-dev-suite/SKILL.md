---
name: clickup-brain-dev-suite
description: ClickUp Brain Dev Suite — Protocolo canônico e formalizado para sistemas multi-agente e automação determinística.
category: "AI Agents & LLM Engineering"
---

# ClickUp Brain Dev Suite

> Suite de skills prontas para uso no **chat do ClickUp (Brain)**, curadas para desenvolvimento de software com IA. Cada skill é um prompt copiável: cole no chat, preencha os campos `<...>` e execute.
>
> Princípios herdados do Q1 Agent Stack: saída estruturada, evidência obrigatória (source-driven), `max_attempts: 3`, e separação entre quem implementa e quem audita.

## Índice

| # | Skill | Módulo |
|---|---|---|
| 1 | Especificação técnica a partir de task | `modules/spec-from-task.md` |
| 2 | Code review estrito com IA | `modules/ai-code-review.md` |
| 3 | Análise de causa-raiz de bug | `modules/root-cause-analysis.md` |
| 4 | Geração de testes orientada a riscos | `modules/risk-driven-tests.md` |
| 5 | Decisão de arquitetura (mini-ADR) | `modules/architecture-decision.md` |
| 6 | Engenharia e hardening de prompts | `modules/prompt-hardening.md` |
| 7 | Decomposição de épico em subtasks | `modules/task-decomposition.md` |
| 8 | Release notes a partir de MRs | `modules/release-notes.md` |
| 9 | 10 Princípios do Agente de Fronteira (Protocolo dos 10 Recibos) | `modules/frontier-operating-principles.md` |
| 10 | Suíte de 4 Testes Adversariais (Benchmark de Alucinação) | `modules/adversarial-benchmarks.md` |

## Como usar no ClickUp

1. Abra o chat do ClickUp Brain (ou um comentário com IA em uma task).
2. Cole o prompt do módulo desejado, preenchendo os campos `<...>` com o contexto da task.
3. Exija a saída no formato definido pelo prompt; se a IA fugir do formato, responda apenas: `Reemita no formato especificado.`
4. Nunca aceite afirmações sem evidência: todos os prompts desta suite exigem citação de fonte (trecho de código, log ou requisito).

## Regras de ouro (aplicar em qualquer prompt)

- **Contexto mínimo viável**: cole apenas o código/log relevante, não o arquivo inteiro.
- **Uma intenção por prompt**: não misture review + refactor + testes na mesma mensagem.
- **Saída estruturada sempre**: tabelas ou YAML, nunca prosa livre para decisões.
- **Iteração limitada**: no máximo 3 refinamentos; se não convergir, o problema é o contexto, não o modelo.



## Validação da skill
1. Validação estrita do identificador de tarefa ClickUp contra o padrão `^[a-z0-9]+$`.
2. Resolução determinística de membros do workspace sem assignees fabricados.
3. Merge de documentos com detecção de conflitos e bloqueio de concorrência.


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de clickup-brain-dev-suite.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.


## Regras e Contratos de Segurança (Safety & Contracts)
- Toda entrada e saída deve respeitar contratos tipados estritos (Zod/TypeScript).
- Política fail-closed: erros determinísticos cancelam o pipeline sem retry desgovernado.
