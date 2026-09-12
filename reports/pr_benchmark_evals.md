### Resumo — Taxonomia Arquitetural e Harness de Sandboxing Adversarial

- **Diferenciação Semântica Canônica:** `MANIFEST.md` e geradores de índice atualizados para distinguir explicitamente **Core Executable Modules (Runtime)** de **Context Knowledge Base (Prompts/Docs)**.
- **Harness de Execução Segura:** Implementado `src/evals/wasm-sandbox-harness.ts` com isolamento de contexto V8 hermético, proteção contra prototype pollution e timeout duro.
- **Testes Comportamentais:** Suíte de 6 testes em `src/evals/wasm-sandbox-harness.test.ts` com 100% de aprovação.
- **Integridade do Acervo:** Total de 388 testes unitários e de integração verdes (`npm test`), portão de integridade aprovado.
