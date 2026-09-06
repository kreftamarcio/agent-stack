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
