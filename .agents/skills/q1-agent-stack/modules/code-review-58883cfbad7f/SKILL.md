---
name: code-review
description: Run a final code review on a pull request
category: "AI Agents & LLM Engineering"
---

Use subagents to review code using all code-review-* skills other than this orchestrator. One subagent per skill. Pass full skill path to subagents. Use xhigh reasoning.

You must return every single issue from every subagent. You can return an unlimited number of findings.
Use raw Markdown to report findings.
Number findings for ease of reference.
Each finding must include a specific file path and line number.

If the GitHub user running the review is the owner of the pull request add a `code-reviewed` label.
Do not leave GitHub comments unless explicitly asked.


## Quando Usar (Triggers de Ativação)
- Ative esta skill quando houver demandas relacionadas a **code-review** (automation).
- Execução de tarefas de engenharia de software, automação e arquitetura envolvendo OpenAI.
- Consulta a padrões canônicos de implementação e boas práticas.
