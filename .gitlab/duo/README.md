# GitLab Duo — Configuração MCP do workspace

O arquivo `mcp.json` conecta o GitLab Duo (Agentic Chat, flows e Duo CLI) ao servidor MCP do ClickUp quando este repositório está aberto como workspace.

## Pré-requisitos (ações manuais, uma vez)

1. **Habilitar MCP no grupo/namespace**: Settings > General > GitLab Duo features > marcar **Allow external MCP tools** > Save changes.
2. **Extensão/CLI compatível**: GitLab for VS Code >= 6.35.6, plugin JetBrains >= 3.14.0 ou Duo CLI >= 8.81.0.
3. **Autenticação ClickUp**: na primeira pergunta ao Duo que exigir dados do ClickUp (ex.: "liste minhas tasks do ClickUp"), o fluxo OAuth do ClickUp inicia automaticamente. Nenhum token é armazenado neste repositório.

> Verifique a URL oficial do servidor MCP do ClickUp na documentação do ClickUp caso a conexão falhe; ajuste o campo `url` se necessário.

## Como validar

- **VS Code**: Command Palette > `GitLab: Show MCP Dashboard` — o servidor `clickup` deve aparecer como conectado.
- **Chat**: pergunte ao Duo Agentic Chat algo como `Quais tasks estão abertas no meu workspace do ClickUp?` e aprove a ferramenta quando solicitado.

## Aprovação de ferramentas

Por segurança, cada chamada de ferramenta externa exige aprovação na primeira vez (ou por sessão). Para pré-aprovar ferramentas específicas, adicione `"approvedTools": ["nome_da_tool"]` à entrada do servidor em `mcp.json`. Evite `"approvedTools": true` (aprova tudo) em conformidade com a skill `preflight-de-seguranca`.
