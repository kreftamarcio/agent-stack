# Q1 Agent Stack — Arquitetura Unificada Monorepo

## 1. Visão Geral
O **Q1 Agent Stack** (`@q1digital/q1-agent-stack`) consolida todos os módulos especializados de Inteligência Artificial, Grafos de Conhecimento, MLOps, Sistemas Distribuídos e Segurança da Q1 Digital em um único ecossistema monorepo governado, versionado e auditável.

```
q1-agent-stack/
├── packages/
│   ├── agents/          # 20 Módulos de Execução, Coordenação & Memória
│   ├── rag/             # 19 Módulos de Graph RAG, Retrieval & Grounding
│   ├── mlops/           # 17 Módulos de Feature Store, Pipelines & Roteamento
│   ├── distributed/     # 9 Módulos de Resiliência, Sagas & Stream Processing
│   ├── security/        # 14 Módulos de DevSecOps, Firewalls & Auditoria
│   └── plugins/         # 1+ Plugins Nativos do Antigravity
├── skills/              # Skills auditadas do Antigravity (ClickUp, Codebase, etc.)
├── agents/              # Definições de papéis e limites de agentes
├── bootstrap/           # Scripts de inicialização de ambiente
├── scripts/             # Engines de consolidação e automação
├── PACKAGES_MANIFEST.md # Catálogo de 80 módulos
├── MCP_ARCHITECTURE.md  # Topologia de servidores MCP
├── DEVELOPMENT.md       # Regras de desenvolvimento e verificação
└── LOOP_HARNESS_GRAFOS.md # Padrões de Loop Architecture & Grafos
```

---

## 2. Padrões de Loop & Graph Architecture
1. **Contratos Estritos de I/O (Zod/TypeScript):**
   Cada pacote expõe schemas tipados em `src/contracts/` ou `src/types/`. Toda comunicação entre nós ou agentes é validada em tempo de execução via Zod.
2. **Topologia de Grafos e Estado Idempotente:**
   Transições de estado são observáveis e persistidas sem efeitos colaterais ocultos.
3. **Resiliência e Circuit Breakers:**
   Loops de validação possuem teto determinístico de retentativas (`max_attempts: 3`), backoff exponencial e detecção de ciclos.
4. **Isolamento de Domínio:**
   Pacotes dentro de `packages/*` podem ser consumidos internamente como dependências de workspace (`"@q1digital/agent-runtime": "workspace:*"`) ou compilados de forma independente.

---

## 3. Automação de Consolidação e Sincronização
Para consolidar ou atualizar todos os repositórios remotos para dentro do monorepo:

```bash
# Atualizar catálogo de pacotes
npm run consolidate:manifest

# Importar e padronizar todos os 80 repositórios no monorepo
npm run consolidate:all
```

---

## 4. Benefícios Arquiteturais da Consolidação
- **Zero Fragmentação:** Fim da manutenção de dezenas de repositórios isolados com dependências desencontradas.
- **Atomic Commits & Refactoring:** Modificações que cruzam múltiplos agentes, RAG e MLOps podem ser testadas e commitadas atomicamente.
- **Governança & Auditoria Únicas:** CI/CD centralizado, auditoria de segurança (`npm audit`), e conformidade estrita com o ecossistema Google Antigravity e ClickUp.
