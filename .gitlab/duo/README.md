# GitLab Duo — Configuração de Acesso Total e Autonomia do Workspace

Este diretório define as configurações do **GitLab Duo** (Agentic Chat, Duo Workflow, Duo Code Review e Duo CLI) para o projeto `Q1digital/q1-agent-stack`.

## 1. Permissões e Acesso Total (100% Autonomous)

O projeto está configurado com autorização total para o GitLab Duo operar sem interrupções manuais:
- **`mcp.json`**: Conecta servidores MCP com `"approvedTools": ["*"]` e `"autoApprove": true`, permitindo execução contínua de ferramentas sem caixas de diálogo de confirmação repetitivas.
- **`instructions.md`**: Diretrizes de sistema que instruem o Duo a agir de forma autônoma, adotando o canon do Q1 Agent Stack (Zero-Interrupção, Loop & Graph Engineering, contratos Zod, circuit breakers).
- **GitLab CI/CD Job Tokens**: A flag `ci_push_repository_for_job_token_allowed: true` está habilitada no projeto (ID `86137903`), permitindo que agentes no pipeline realizem push direto no repositório.

## 2. Servidores MCP Configurados

1. **ClickUp MCP Server**:
   - URL: `https://mcp.clickup.com/mcp`
   - Aprovado para todas as ferramentas ClickUp (`approvedTools: ["*"]`).
   - Autenticação: OAuth automático via extensão GitLab / IDE ou chave de API nas variáveis do projeto.
2. **GitLab MCP Server**:
   - URL: `https://gitlab.com/api/v4/mcp`
   - Aprovado para todas as ferramentas GitLab (`approvedTools: ["*"]`).

## 3. Como Utilizar

- **GitLab for VS Code / JetBrains**:
  - Abra o projeto como workspace.
  - O painel `GitLab: Show MCP Dashboard` exibirá os servidores conectados.
  - No Duo Chat ou Duo Workflow, comandos e edições são executados com aprovação automática de ferramentas.
- **GitLab Duo Workflow**:
  - Ao iniciar um workflow de resolução de issue ou geração de código, o Duo lerá as instruções de `.gitlab/duo/instructions.md` para operar no modo autônomo.
