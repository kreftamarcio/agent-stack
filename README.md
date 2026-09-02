<div align="center">

# ⚡ Q1 AGENT STACK

**The Enterprise-Grade, Autonomous AI Multi-Agent & Graph Architecture Monorepo**

[![CI Status](https://github.com/kreftamarcio/q1-agent-stack/actions/workflows/ci.yml/badge.svg)](https://github.com/kreftamarcio/q1-agent-stack/actions/workflows/ci.yml)
[![CodeQL Security](https://github.com/kreftamarcio/q1-agent-stack/actions/workflows/codeql.yml/badge.svg)](https://github.com/kreftamarcio/q1-agent-stack/actions/workflows/codeql.yml)
[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)](LICENSE)
[![Node: >=20.0.0](https://img.shields.io/badge/Node.js-%3E%3D20.0.0-339933?logo=node.js)](package.json)
[![TypeScript: 5.4+](https://img.shields.io/badge/TypeScript-5.4+-3178C6?logo=typescript)](tsconfig.json)
[![Zod Validated](https://img.shields.io/badge/Contracts-Zod--Validated-3E67B1?logo=zod)](src/index.ts)
[![Antigravity 2.0 Ready](https://img.shields.io/badge/Google_Antigravity-2.0_Native-FF6F00)](packages/plugins/instaantigravity)

*A unified, versioned, observable monorepo consolidating 80+ state-of-the-art AI agent packages, Graph RAG engines, MLOps platforms, resilient distributed sagas, and enterprise security tools.*

---

[Módulos & Pacotes](#-catálogo-de-módulos-consolidados) • [Arquitetura de Grafos](#-arquitetura-e-topologia-de-grafos) • [Contratos Estritos](#-loop--graph-architecture-padrões) • [Instalação Rápida](#-instalação-e-início-rápido) • [Contribuindo](#-governança-e-contribuição)

</div>

---

## 🎯 Princípios de Desenvolvimento e Arquitetura e Princípios Fundamentais

O **Q1 Agent Stack** foi construído com base em uma premissa clara: infraestrutura para agentes autônomos deve ser tratada com o mesmo rigor de sistemas distribuídos de missão crítica, e não como scripts ou prompts experimentais.

1. **Unificação Modular (80 Módulos Integrados):** Centralização de agentes, Graph RAG, MLOps, transações Saga e segurança em um único workspace desacoplado e versionado (`@q1digital/*`).
2. **Loop & Graph Architecture:** Circuit breakers determinísticos, limites rígidos de retentativas (`max_attempts: 3`), backoff exponencial e prevenção ativa de loops infinitos.
3. **Contratos Estritos de I/O em Tempo de Execução:** Validação 100% via **Zod & TypeScript** em cada nó, garantindo que nenhum dado não tipado ou inválido transite entre agentes.
4. **Separação entre Implementação e Auditoria:** Papéis bem definidos onde executores não aprovam o próprio trabalho e a verificação é baseada em evidências reproduzíveis.
5. **Integração Nativa Google Antigravity & ClickUp:** Suporte a plugins de primeira classe, automações auditadas e pipelines CI/CD automatizados com SAST e CodeQL.

---

## 🏛️ Arquitetura e Topologia de Grafos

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

## 📦 Catálogo de Módulos Consolidados

O monorepo está organizado em 6 pilares de domínio técnico em `packages/`:

| Domínio | Qtd | Pacotes Notáveis | Finalidade |
|---|:---:|---|---|
| [`packages/agents/`](packages/agents/) | **20** | `swarm-coordinator`, `agent-replay`, `agent-sandbox`, `agent-memory-index`, `task-decomposer`, `reflection-engine` | Execução, coordenação multi-agente, consenso e time-travel debugging. |
| [`packages/rag/`](packages/rag/) | **19** | `graph-rag`, `hybrid-search`, `hallucination-detector`, `reranker-server`, `chunk-optimizer`, `knowledge-graph-builder` | RAG aumentado por grafos de conhecimento, reranking e grounding factual. |
| [`packages/mlops/`](packages/mlops/) | **17** | `feature-store`, `pipeline-orchestrator`, `model-monitor`, `model-router`, `experiment-tracker`, `synthetic-data-gen` | Orquestração de pipelines de ML, feature stores online/offline e roteamento de LLMs. |
| [`packages/distributed/`](packages/distributed/) | **9** | `saga-orchestrator`, `stream-processor`, `rate-limiter-pro`, `cache-invalidator`, `data-lakehouse` | Padrão Saga distribuído, tolerância a falhas e processamento de streams em tempo real. |
| [`packages/security/`](packages/security/) | **14** | `agent-supply-chain-firewall`, `q1-agent-adversarial-bench`, `threat-modeler`, `audit-chain`, `policy-engine` | Firewalls de supply-chain, benchmarks adversariais e logs de auditoria criptográficos. |
| [`packages/plugins/`](packages/plugins/) | **1+** | `instaantigravity` | Plugins nativos para ecossistemas de agentes de produção (Meta Graph API / Antigravity). |

👉 Consulte o [**PACKAGES_MANIFEST.md**](PACKAGES_MANIFEST.md) para a lista completa com os 80 módulos e seus metadados.

---

## 🔁 Loop & Graph Architecture Padrões

1. **Idempotência de Nós:** Nenhum nó do grafo produz efeitos colaterais sem persistência explícita de checkpoint.
2. **Circuit Breakers & Retentativas Limitadas:** Máximo de 3 tentativas com backoff e transição para estado seguro de fallback.
3. **Contratos Zod Tipados:** Schemas de dados validados estritamente no runtime:
   ```typescript
   import { AgentStateSchema, GraphNodeContractSchema } from "@q1digital/q1-agent-stack";

   const validState = AgentStateSchema.parse({
     agentId: "123e4567-e89b-12d3-a456-426614174000",
     sessionId: "session-q1-001",
     status: "executing",
     currentStep: 1,
     maxAttempts: 3
   });
   ```

---

## ⚡ Instalação e Início Rápido

```bash
# 1. Clonar o repositório Monorepo
git clone https://github.com/kreftamarcio/q1-agent-stack.git
cd q1-agent-stack

# 2. Instalar dependências de todos os workspaces
npm install

# 3. Executar validação de tipos e testes unitários
npm test
npm run typecheck

# 4. Verificar conformidade de segurança
npm run audit:security
```

### Comandos de Automação do Workspace
```bash
# Atualizar catálogo PACKAGES_MANIFEST.md
npm run consolidate:manifest

# Sincronizar e reimportar pacotes remotos
npm run consolidate:all
```

---

## 📜 Governança e Contribuição

- [`DEVELOPMENT.md`](DEVELOPMENT.md): Regras de desenvolvimento e padrões de código.
- [`MONOREPO_ARCHITECTURE.md`](MONOREPO_ARCHITECTURE.md): Detalhamento técnico da arquitetura.
- [`LOOP_HARNESS_GRAFOS.md`](LOOP_HARNESS_GRAFOS.md): Guia de arquitetura de grafos e loops.
- [`MCP_ARCHITECTURE.md`](MCP_ARCHITECTURE.md): Topologia e especificações dos servidores MCP.
- [`SECURITY.md`](SECURITY.md): Política de divulgação responsável de vulnerabilidades.

---

<div align="center">

Desenvolvido por **[Marcio Krefta](https://github.com/kreftamarcio)** — Desenvolvedor de Software com IA.

</div>
