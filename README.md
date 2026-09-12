# ⚡ Q1 AGENT STACK

**The Enterprise-Grade, Autonomous AI Multi-Agent & Graph Architecture Monorepo**

- **Repositório:** https://github.com/kreftamarcio/q1-agent-stack
- **Espelho GitLab:** https://gitlab.com/Q1digital/q1-agent-stack
- **Stack Tecnológica:** TypeScript 5.4+ (Strict), Node.js >=20, Zod (Runtime Validation), Google Antigravity 2.0 Native, ClickUp Integration.
- **Licença:** MIT — ver [`LICENSE`](LICENSE)

---

## 🎯 Princípios Fundamentais & Arquitetura

O **Q1 Agent Stack** é um monorepo consolidando 80+ módulos modulares organizados sob a premissa de sistemas distribuídos de missão crítica:

1. **Unificação Modular (80 Módulos Integrados):** Workspace unificado em `@q1digital/*` divididos em 6 domínios técnicos em `packages/`.
2. **Loop & Graph Architecture:** Circuit breakers determinísticos, limite estrito de 3 tentativas (`max_attempts: 3`), backoff exponencial e prevenção ativa de loops infinitos.
3. **Contratos Estritos de I/O em Tempo de Execução:** Validação 100% tipada com Zod e TypeScript em cada nó/agente (`AgentStateSchema`, `GraphNodeContractSchema`).
4. **Separação entre Implementação e Auditoria:** Papéis desacoplados onde quem executa não audita o próprio resultado, com verificação formal de integridade.
5. **Integração Google Antigravity & ClickUp:** Suporte a plugins de primeira classe, automações auditadas e pipelines CI/CD nativos do GitLab com SAST, Secret Detection e Dependency Scanning.

---

## 🏛️ Topologia de Grafos e Domínios

```mermaid
flowchart TD
    subgraph Core ["⚡ Q1 Agent Stack Core Hub (@q1digital/q1-agent-stack)"]
        State["AgentState & State Machines"]
        Contracts["Zod I/O Contracts"]
        Breaker["Circuit Breaker & Fallback Policy"]
    end

    subgraph AgentsDomain ["🤖 Multi-Agent Systems (20 Módulos)"]
        Swarm["@q1digital/swarm-coordinator"]
        Replay["@q1digital/agent-replay"]
        Memory["@q1digital/agent-memory-index"]
        Sandbox["@q1digital/agent-sandbox"]
        Decomp["@q1digital/task-decomposer"]
    end

    subgraph RAGDomain ["🧠 Graph RAG & Retrieval (19 Módulos)"]
        GraphRAG["@q1digital/graph-rag"]
        Hybrid["@q1digital/hybrid-search"]
        Hallucination["@q1digital/hallucination-detector"]
        Reranker["@q1digital/reranker-server"]
    end

    subgraph MLOpsDomain ["⚙️ MLOps & Platform (17 Módulos)"]
        FeatureStore["@q1digital/feature-store"]
        Pipeline["@q1digital/pipeline-orchestrator"]
        ModelRouter["@q1digital/model-router"]
        Monitor["@q1digital/model-monitor"]
    end

    subgraph DistDomain ["🛡️ Distributed Systems & Sagas (9 Módulos)"]
        Saga["@q1digital/saga-orchestrator"]
        Stream["@q1digital/stream-processor"]
        RateLimit["@q1digital/rate-limiter-pro"]
    end

    subgraph SecDomain ["🔒 Security & DevSecOps (14 Módulos)"]
        Firewall["@q1digital/agent-supply-chain-firewall"]
        Bench["@q1digital/q1-agent-adversarial-bench"]
        AuditChain["@q1digital/audit-chain"]
    end

    Core --> AgentsDomain
    Core --> RAGDomain
    Core --> MLOpsDomain
    Core --> DistDomain
    Core --> SecDomain
```

---

## 📦 Catálogo de Módulos (80 Pacotes em `packages/`)

| Domínio | Qtd | Pacotes Notáveis | Finalidade |
|---|:---:|---|---|
| `packages/agents/` | **20** | `swarm-coordinator`, `agent-replay`, `agent-sandbox`, `agent-memory-index`, `task-decomposer`, `reflection-engine` | Coordenação multi-agente, consenso, time-travel debugging e sandboxing. |
| `packages/rag/` | **19** | `graph-rag`, `hybrid-search`, `hallucination-detector`, `reranker-server`, `chunk-optimizer`, `knowledge-graph-builder` | RAG em grafos de conhecimento, reranking e grounding factual. |
| `packages/mlops/` | **17** | `feature-store`, `pipeline-orchestrator`, `model-monitor`, `model-router`, `experiment-tracker`, `synthetic-data-gen` | Orquestração MLOps, feature store online/offline e roteamento de LLMs. |
| `packages/distributed/` | **9** | `saga-orchestrator`, `stream-processor`, `rate-limiter-pro`, `cache-invalidator`, `data-lakehouse` | Padrão Saga distribuído, tolerância a falhas e streams em tempo real. |
| `packages/security/` | **14** | `agent-supply-chain-firewall`, `q1-agent-adversarial-bench`, `threat-modeler`, `audit-chain`, `policy-engine` | Firewalls de supply-chain de IA, benchmarks adversariais e auditoria criptográfica. |
| `packages/plugins/` | **1+** | `instaantigravity` | Plugins nativos para ecossistemas de agentes de produção (Meta Graph API / Antigravity). |

---

## 🧩 Skills Engine (59 Skills Indexadas)

O catálogo de skills agnósticas de agente é indexado por um **registro machine-readable** (`skills/registry.json`) com contrato Zod estrito validado no CI a cada pipeline. Seguindo as orientações da **Anthropic** (*Equipping Agents for the Real World*), o núcleo opera via **Roteamento Semântico On-Demand**, eliminando gatilhos genéricos "catch-all":

- **`skills/registry.json`** — índice canônico das 59 skills com domínio, guardrails (`maxAttempts <= 3`, `evidenceRequired: true`) e ciclo de vida estrito. Estado do arquivo medido em 07/09/2026: **59 entradas, todas marcadas `validated`**; nenhuma em `unverified` ou `draft`.
  - ⚠️ **A proveniência dessas marcações está sob revisão.** As 59 entradas compartilham um único `lastRun`, idêntico ao milissegundo e posterior ao próprio `generatedAt` do arquivo. Até que o registro seja regenerado com execução por skill, trate `validated` como não comprovado. Ver "Limitações e não implementado".
- **`src/skills-registry/contract.ts`** — contrato Zod do registro, coberto por testes (`npm test`).
- **`skills/registry.mcp-tool.json`** — ferramenta MCP `query_skill_registry` para consumo por qualquer agente compatível.

Destaques do catálogo por domínio:

| Grupo | Skills em Destaque |
|---|---|
| **Frontier Elite (Raciocínio Avançado)** | `cognitive-verifier-tree` (MCTS ToT), `adversarial-redteam-probe` (Zero-Trust), `recursive-subgoal-decomposer` (DAG Kahn), `dynamic-context-pruner-v2` (KV Cache), `deterministic-self-healing-loop` (AST Rollback), `cross-model-consensus-judge` (Opus/Fable/Astra Jury) |
| **Anti-Alucinação & Grounding (7 Camadas COG)** | `anti-hallucination-source-driven` (L1), `anti-hallucination-memory-anchor` (L2), `anti-hallucination-clickup-brain` (L3), `anti-hallucination-structured-output` (L4), `anti-hallucination-adversarial-11` (L5), `anti-hallucination-doubt-driven` (L6), `anti-hallucination-deterministic-gate` (L7) |
| **Segurança & Governança** | `preflight-de-seguranca` (validada), `agent-supply-chain-security` (validada), `formal-verification-state-guard` (validada), `prompt-injection-defense` (draft), `tool-use-guardrails` (draft) |
| **Qualidade & Loop Engineering** | `code-review-estrito` (validada), `review-de-arquitetura` (validada), `loop-graph-architecture` (validada), `dag-orchestrator-loop-gating` (validada), `evals-de-prompt-e-rag` (validada) |
| **Extração & Auditoria** | `extracao-e-auditoria` (validada — 5 gates estáticos e 17 módulos de diagnóstico) |
| **Automação & Integrações** | `instaantigravity-automation-engine`, `clickup-brain-dev-suite` (draft), `n8n-mcp-agentic-bridge`, `n8n-deterministic-workflow-guard` |

Integrações de workspace: `.gitlab/duo/mcp.json` conecta o GitLab Duo ao servidor MCP do ClickUp.

---

## 🔁 Padrões de Loop Engineering & Contratos Zod

```typescript
import { AgentStateSchema, GraphNodeContractSchema } from "@q1digital/q1-agent-stack";

// Validação de estado estrito de runtime
const validState = AgentStateSchema.parse({
  agentId: "123e4567-e89b-12d3-a456-426614174000",
  sessionId: "session-q1-001",
  status: "executing",
  currentStep: 1,
  maxAttempts: 3
});
```

---

## ⚡ Comandos Principais do Monorepo

```bash
# Instalação das dependências do workspace
npm install

# Testes e validação estrita de tipos
npm test
npm run typecheck

# Auditoria de segurança
npm run audit:security

# Catálogo e sincronização de pacotes
npm run consolidate:manifest
npm run consolidate:all
```

## 🛡️ CI/CD (GitLab nativo)

Todo MR e todo push na `main` executam o pipeline definido em `.gitlab-ci.yml` (Node 22):

| Estágio | Jobs |
|---|---|
| quality | `typecheck` |
| test | `unit_tests` (inclui os testes do contrato do registro de skills) |
| security | `audit_security` + templates de **SAST** e **Secret Detection** |

O template de Dependency Scanning está incluído no `.gitlab-ci.yml`, mas o job correspondente não aparece nas execuções observadas.

No GitHub, `.github/workflows/ci.yml` roda em pull requests e pushes para `main` com quatro jobs bloqueantes: `typecheck`, `unit tests`, `dependency audit` e `lockfile drift`.

---

## 📜 Documentos de Governança
- [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md): Regras de desenvolvimento e padrões de código.
- [`docs/MONOREPO_ARCHITECTURE.md`](docs/MONOREPO_ARCHITECTURE.md): Detalhamento técnico da arquitetura.
- [`docs/LOOP_HARNESS_GRAFOS.md`](docs/LOOP_HARNESS_GRAFOS.md): Guia de arquitetura de grafos e loops.
- [`docs/PACKAGES_MANIFEST.md`](docs/PACKAGES_MANIFEST.md): Lista completa dos 80 módulos e seus metadados.
- [`skills/registry.json`](skills/registry.json): Registro canônico e machine-readable das 59 skills.
- [`SECURITY.md`](SECURITY.md): Política de divulgação responsável de vulnerabilidades.

---

## ⚠️ Limitações e não implementado

Seção mantida deliberadamente: documentação que corre à frente da implementação é pior que documentação nenhuma.

**Não implementado**
- `scripts/q1-clickup-sync.ts` não existe. O workflow `clickup-brain-integration.yml` está declarado como não implementado e falha se acionado.
- `Dockerfile` é esqueleto: imagens base sem digest, `COPY` comentado e `ENTRYPOINT` para um binário ausente no contexto de build.
- Nenhuma tag e nenhuma release publicadas, apesar de `package.json` declarar `version: 1.0.0`. Não há `CHANGELOG`.
- Sem `.github/dependabot.yml`.

**Cobertura parcial**
- `typecheck` e testes alcançam apenas `src/`: o `tsconfig.json` da raiz usa `include: ["src/**/*"]` e o script `test` roda `src/**/*.test.ts`. Os 80 pacotes de `packages/*` não são compilados nem testados por nenhuma pipeline.
- Não há gate de cobertura de testes.

**Dívida datada (07/09/2026)**
- `registry.json`: 59 entradas `validated` com um único `lastRun` compartilhado, posterior ao `generatedAt`. Regeneração com execução por skill pendente.
- `zod` está em `devDependencies` embora `src/index.ts` o importe em tempo de execução.
- `PACKAGES_MANIFEST.md` existe na raiz e em `docs/` com o mesmo conteúdo.

---
Desenvolvido por **Marcio Krefta** — Q1 Digital
