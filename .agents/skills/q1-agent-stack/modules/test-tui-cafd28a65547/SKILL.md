---
name: test-tui
description: Guide for testing Codex TUI interactively
---

You can start and use Codex TUI to verify changes. 

Important notes:

Start interactively.
Always set RUST_LOG="trace" when starting the process.
Pass `-c log_dir=<some_temp_dir>` argument to have logs written to a specific directory to help with debugging.
When sending a test message programmatically, send text first, then send Enter in a separate write (do not send text + Enter in one burst).
Use `just codex` target to run - `just codex -c ...`


## Quando Usar (Triggers de Ativação)
- Ative esta skill quando houver demandas relacionadas a **test-tui-cafd28a65547** (agents).
- Execução de tarefas de engenharia de software, automação e arquitetura envolvendo codex.
- Consulta a padrões canônicos de implementação e boas práticas.
