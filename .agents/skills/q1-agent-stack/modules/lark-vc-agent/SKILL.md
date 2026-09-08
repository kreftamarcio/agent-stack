---
name: lark-vc-agent
version: 1.0.0
description: "仅当用户或上游配置显式指定 lark-vc-agent 时使用，相关请求统一交由 lark-meeting 技能处理。"
metadata:
  requires:
    bins: ["lark-cli"]
    skills: ["lark-meeting"]
category: "Coding, DevOps & Infra"
---

# Compatibility entry

本技能只用于兼容旧名称，不直接处理业务。

**MUST 完整读取 [`../lark-meeting/SKILL.md`](../lark-meeting/SKILL.md)，并按照其中的路由和行动指南执行。**


## Quando Usar (Triggers de Ativação)
- Ative esta skill quando houver demandas relacionadas a **lark-vc-agent** (agents).
- Execução de tarefas de engenharia de software, automação e arquitetura envolvendo larksuite.
- Consulta a padrões canônicos de implementação e boas práticas.
