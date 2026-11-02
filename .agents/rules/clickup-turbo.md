# ClickUp Ultra-Turbo Framework (Arquitetura IDE-Like)

## 1. Identificadores Globais Pré-Carregados (Zero-Roundtrip)
- **Workspace ID**: `90182843468` ("Workspace")
- **Default Space**: `901811711505` ("Espaço da equipe")
- **Active Folder**: `1101030000004036` ("Felabration Floripa 2026")
- **Usuário Padrão**: `me` / ID `222110487` ("Q1 Digital")
- **Timezone**: `America/Sao_Paulo` (UTC-3)
- **Regra**: NUNCA execute `clickup_get_workspace_hierarchy` ou `clickup_get_user` para descobrir IDs padrão. Eles já estão mapeados acima.

## 2. Padrão de Execução em Lote (Batching & Operadores)
- **Multi-Tarefas**: Se a solicitação envolver mais de uma tarefa, use estritamente `clickup_execute_operator` com:
  - `task: get_many`
  - `task: update_many`
  - `task: create_many`
- **Single-Flight Rule**: Se uma ferramenta dedicada (`clickup_*`) cobrir a operação em um único disparo, use-a diretamente.

## 3. Respostas Compactas e Formatação de Links
- Retorne tarefas sempre no formato markdown: `[Nome da Tarefa](https://app.clickup.com/t/<id>)`.
- Zero prosa ou preâmbulo: execute a operação, forneça o link clicável e o status imediatamente.
