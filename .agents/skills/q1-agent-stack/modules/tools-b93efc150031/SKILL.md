---
name: "tools"
description: Utilitários canônicos de ferramentas e automação para modelos de linguagem e agentes autônomos.
category: "General / Uncategorized"
company: "Moonshot (Kimi)"
tier: official
score: 63.88
rank: 1325
url: "https://github.com/MoonshotAI/kimi-code/blob/main/packages/agent-core-v2/src/features/skill/tools/skill.md"
---

Invoke a registered skill from the current skill listing. BLOCKING REQUIREMENT: when a skill from the listing matches the user's request, you MUST call this tool (not free-form text). Do not re-invoke a skill to repeat work already done: if a `<skill-loaded>` block for it with the same `args` is already present in the conversation, follow those instructions directly instead of calling the tool again. Do call the tool again when you need the skill with different arguments — the loaded block was expanded with the earlier `args` and will not reflect new inputs.

## Quando Usar (Triggers de Ativação)
- Ative esta skill quando houver demandas relacionadas a **tools-b93efc150031** (agents).
- Execução de tarefas de engenharia de software, automação e arquitetura envolvendo kimi-code.
- Consulta a padrões canônicos de implementação e boas práticas.
