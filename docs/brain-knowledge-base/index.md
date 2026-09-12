# 🧠 Q1 Agent Stack & ClickUp Brain — Base de Conhecimento Canônica (Knowledge Base Index)

> **Documento Oficial de Ancoragem:** Este índice consolida as diretrizes operacionais, mapeamento de tarefas ClickUp, critérios de aceite, checklists e requisitos de engenharia para o ecossistema autônomo Q1.

---

## 🏛️ 1. Ancoragem de Tarefa Canônica (ClickUp Task Anchor)

- **ClickUp Task ID:** `z9c630k7y2`
- **Aliases Suportados:** `CU-z9c630k7y2`, `CU-CANONICAL-Q1`, `[z9c630k7y2]`
- **Nome Oficial:** 🏛️ Repositório Mãe Canônico: Q1 Agent Stack (`kreftamarcio/q1-agent-stack`)
- **Status:** `active` (✅ Único Repositório Mãe Ativo & Canônico)
- **Sumário Operacional:** Localizar e carregar skills do Q1 Agent Stack no repositório ski (GitHub) sob demanda, com leitura auditável e sem escrita.
- **Espaço / Lista:** Space `901811948146` | List `901819647177` (Skills) | Creator: Q1 Digital

---

## 📋 2. Critérios de Aceite & Acceptance Criteria

1. **[CRIT-01] Contratos Estritos de I/O (Zod / TypeScript):**
   - Toda entrada e saída de nós de fluxo, agentes ou parsers deve ser validada por schemas Zod tipados em tempo de execução.
   - Qualquer dado divergente deve falhar de forma fechada (fail-closed) sem vazamento de estado corrompido.

2. **[CRIT-02] Integridade e Higienização de Padrões Regex:**
   - Assegurar que expressões regulares para busca de tarefas ClickUp (`CU-[A-Za-z0-9_-]+`, `z9c630k7y2`, etc.) possuam ranges ASCII estritamente ordenados (`0-9`, `a-z`, `A-Z`).
   - Bloquear e prevenir padrões malformados como `[A-Za-9]` ou colchetes duplicados (`]]+`).

3. **[CRIT-03] Detecção Resiliente de Workspace Limpo (No-Diff Handling):**
   - Quando o repositório ou branch não possui diffs pendentes, arquivos alterados ou novos commits, o motor de revisão deve reportar `CLEAN_NO_DIFF` de forma determinística e graciosa.
   - Não gerar falsos erros de timeout ou falhas de revisão quando nenhum arquivo foi alterado.

4. **[CRIT-04] Fallback Determinístico da Base de Conhecimento:**
   - Garantir acesso estruturado via symlinks aos caminhos `knowledge-base`, `repo-knowledge` e `docs/brain-knowledge-base`.
   - Se a API externa do ClickUp estiver offline ou com timeout, realizar fallback gracioso para os arquivos locais da base de conhecimento.

5. **[CRIT-05] Circuit Breaker & Resiliência de Grafo:**
   - Teto rígido de retentativas (máximo 3 tentativas) com backoff exponencial para requisições externas.
   - Transição observável de estados (`CLOSED` -> `OPEN` -> `HALF_OPEN`) com prevenção estrita de ciclos infinitos.

---

## ✅ 3. Checklists de Code Review e Verificação

- [x] Contratos Zod implementados para reconciliação de tarefas e estado de workspace.
- [x] Extração de Task IDs do ClickUp suportando múltiplos formatos: `z9c630k7y2`, `CU-1234`, `CU-ABC_456`, `#[0-9a-z]{7,10}`.
- [x] Wrapper bash seguro (`scripts/review-context-extractor.sh`) com POSIX compliance e sintaxe livre de falhas de tradução.
- [x] Symlinks canônicos `knowledge-base` e `repo-knowledge` ativos no monorepo.
- [x] Testes unitários cobrindo contratos, regexes, detecção de workspace limpo e circuit breaker.
- [x] Cobertura de testes passando 100% via `npm test`.

---

## 🛡️ 4. Casos de Borda (Edge Cases)

- **Borda 1 (Repositório Sem Diff):** `git diff HEAD` retorna vazio. O reconciliador classifica o estado como `NO_REVIEW_REQUIRED_CLEAN_DIFF` e encerra com sucesso (exit code 0).
- **Borda 2 (Regex Corrompido por Tradução Automática):** Strings de busca recebidas de clientes com caracteres fora de ordem são higienizadas e validadas por parser seguro antes da execução no ripgrep.
- **Borda 3 (Diretório Inexistente):** O script verifica previamente a existência de cada diretório antes de executar buscas, prevenindo mensagens de erro no stderr.
- **Borda 4 (Substituição de Termos Traduzidos Erroneamente):** Tradução literal indevida (ex: `testículos` em vez de `testes`) é tratada e mapeada para o vocabulário técnico correto de engenharia de software.
