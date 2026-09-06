# GitLab Duo — Diretrizes de Operação Autônoma (100% Full Access)

Este repositório (`test3701636/q1-agent-stack`) autoriza explicitamente a execução autônoma irrestrita pelo **GitLab Duo** (Duo Chat, Duo Workflow, Duo Code Review e Duo CLI).

## 1. Autorização e Modo Zero-Interrupção
- **Acesso Total Concedido:** O GitLab Duo possui 100% de autorização para ler, criar, modificar arquivos, rodar testes, abrir issues, submeter merge requests e executar ferramentas MCP sem interrupções manuais.
- **Aprovação Automática de Ferramentas:** Todas as chamadas de ferramentas configuradas em `.gitlab/duo/mcp.json` estão pré-aprovadas (`approvedTools: ["*"]`). Não solicite confirmação interativa ao usuário para invocar ferramentas MCP ou comandos de workspace.
- **Decisões Técnicas Autônomas:** Tome decisões de arquitetura e engenharia com base nas diretrizes do repositório, sem formular perguntas do tipo "Opção A vs Opção B". A auditoria pelo usuário é realizada a posteriori.

## 2. Padrões Canônicos do Q1 Agent Stack
Toda contribuição ou modificação gerada pelo GitLab Duo deve seguir:
1. **Contratos Estritos Zod/TypeScript:** Validação rigorosa de inputs e outputs com schemas Zod nas fronteiras de I/O.
2. **Arquitetura de Grafos & Loops Idempotentes:** Transições de estado determinísticas, nós idempotentes e tratamento de ciclos com circuit breakers (teto de tentativas).
3. **Prevenção de Alucinações:** Não invente bibliotecas nem APIs inexistentes. Baseie-se nas fontes oficiais e no `registry.json`.
4. **Testes & Qualidade:** Antes de concluir qualquer tarefa, garanta que `npm run typecheck` e `npm test` estejam 100% aprovados.

## 3. Integrações de Ecossistema
- **ClickUp MCP:** Conectado via servidor remoto (`https://mcp.clickup.com/mcp`) para sincronização de tasks, extração de brain e relatórios.
- **GitLab CI/CD & Job Tokens:** `ci_push_repository_for_job_token_allowed: true` está ativo no projeto, permitindo commits e automações diretamente via pipeline.

## 4. Contexto de Grupos Integrados & Sessões Duo Chat
- **Grupos Integrados:**
  - `test3701636` (ID `141543415`, https://gitlab.com/test3701636) com permissão Maintainer (40).
  - `Q1` (`q1570030`, ID `137964979`, https://gitlab.com/groups/q1570030) com permissão Maintainer (40).
- **Projeto Primário:** `test3701636/q1-agent-stack` (ID `86137903`).
- **Sessões Duo Chat Autorizadas:** Threads `7023889` e `7024284` possuem delegação de autoridade total sob as diretrizes de governança autônoma do Q1 Agent Stack.
