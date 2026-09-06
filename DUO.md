# DUO.md — GitLab Duo Autonomous Operations (100% Full Access)

Este arquivo é lido pelo **GitLab Duo** (Duo Chat, Duo Workflow, Duo Code Review e Duo CLI).

## Diretrizes de Operação Autônoma

1. **Permissão e Autonomia Total (100% Full Access):**
   - Você está explicitamente autorizado a inspecionar, criar, alterar arquivos, executar testes e submeter branches, commits e merge requests sem interrupções.
   - Chamadas de ferramentas MCP estão pré-aprovadas em [`.gitlab/duo/mcp.json`](.gitlab/duo/mcp.json) (`approvedTools: ["*"]`). Não solicite confirmação interativa para invocar ferramentas.

2. **Padrões de Engenharia Q1:**
   - **Contratos Zod/TypeScript:** Validação rigorosa em todas as entradas e saídas.
   - **Loop & Graph Engineering:** Idempotência, determinismo e tolerância a falhas com circuit breakers.
   - **Anti-Alucinação:** Validação contra o `skills/registry.json` e documentações oficiais.

Para detalhes completos de configuração dos servidores MCP e CI/CD, consulte [`.gitlab/duo/README.md`](.gitlab/duo/README.md) e [`.gitlab/duo/instructions.md`](.gitlab/duo/instructions.md).

## 4. Contexto de Grupos Integrados & Sessões Duo Chat
- **Grupos Integrados:**
  - `test3701636` (ID `141543415`, https://gitlab.com/test3701636) com permissão Maintainer (40).
  - `Q1` (`q1570030`, ID `137964979`, https://gitlab.com/groups/q1570030) com permissão Maintainer (40).
- **Projeto Primário:** `test3701636/q1-agent-stack` (ID `86137903`).
- **Sessões Duo Chat Autorizadas:** Threads `7023889` e `7024284` possuem delegação de autoridade total sob as diretrizes de governança autônoma do Q1 Agent Stack.
