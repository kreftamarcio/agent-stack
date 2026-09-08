# Q1 Agent Stack — Unified Monorepo Packages Manifest

Este documento cataloga todos os módulos, bibliotecas e agentes unificados dentro da arquitetura Monorepo do **Q1 Agent Stack** (`@q1digital/q1-agent-stack`).

## Estrutura de Domínios

### 📂 `packages/agents/` (20 módulos)

| Pacote | Nome Workspace | Descrição / Papel |
|---|---|---|
| [`swarm-coordinator`](packages/agents/swarm-coordinator) | `@q1digital/swarm-coordinator` | AI Agent Infrastructure |
| [`agent-replay`](packages/agents/agent-replay) | `@q1digital/agent-replay` | AI Agent Infrastructure |
| [`agent-sandbox`](packages/agents/agent-sandbox) | `@q1digital/agent-sandbox` | AI Agent Infrastructure |
| [`agent-memory-index`](packages/agents/agent-memory-index) | `@q1digital/agent-memory-index` | AI Agent Infrastructure |
| [`agent-memory`](packages/agents/agent-memory) | `@q1digital/agent-memory` | Long-term memory for AI agents: episodic, semantic, and procedural stores with temporal decay, importance scoring, and consolidation |
| [`agent-runtime`](packages/agents/agent-runtime) | `@q1digital/agent-runtime` | Agent execution runtime with bounded loops, resource budgets, tool sandboxing, execution traces, and cooperative cancellation |
| [`multi-agent-orchestrator`](packages/agents/multi-agent-orchestrator) | `@q1digital/multi-agent-orchestrator` | Contract-first substrate for orchestrating cooperative LLM agents: declarative topologies, explicit failure semantics, schema-gated outputs, MCP tool interoperability, and structural observability. |
| [`task-decomposer`](packages/agents/task-decomposer) | `@q1digital/task-decomposer` | AI Agent Infrastructure |
| [`reflection-engine`](packages/agents/reflection-engine) | `@q1digital/reflection-engine` | AI Agent Infrastructure |
| [`conversation-state-machine`](packages/agents/conversation-state-machine) | `@q1digital/conversation-state-machine` | AI Agent Infrastructure |
| [`agent-handoff`](packages/agents/agent-handoff) | `@q1digital/agent-handoff` | AI Agent Infrastructure |
| [`agent-rate-controller`](packages/agents/agent-rate-controller) | `@q1digital/agent-rate-controller` | AI Agent Infrastructure |
| [`agent-persona-engine`](packages/agents/agent-persona-engine) | `@q1digital/agent-persona-engine` | AI Agent Infrastructure |
| [`agent-telemetry`](packages/agents/agent-telemetry) | `@q1digital/agent-telemetry` | AI Agent Infrastructure |
| [`decision-tree-agent`](packages/agents/decision-tree-agent) | `@q1digital/decision-tree-agent` | AI Agent Infrastructure |
| [`agent-evaluator`](packages/agents/agent-evaluator) | `@q1digital/agent-evaluator` | AI Agent Infrastructure |
| [`agent-marketplace`](packages/agents/agent-marketplace) | `@q1digital/agent-marketplace` | AI Agent Infrastructure |
| [`agent-debugger`](packages/agents/agent-debugger) | `@q1digital/agent-debugger` | AI Agent Infrastructure |
| [`self-improving-agent-runtime`](packages/agents/self-improving-agent-runtime) | `@q1digital/self-improving-agent-runtime` | Módulo de desenvolvimento integrado Q1 |
| [`git-native-agent-state`](packages/agents/git-native-agent-state) | `@q1digital/git-native-agent-state` | Módulo de desenvolvimento integrado Q1 |

### 📂 `packages/rag/` (19 módulos)

| Pacote | Nome Workspace | Descrição / Papel |
|---|---|---|
| [`graph-rag`](packages/rag/graph-rag) | `@q1digital/graph-rag` | AI Agent Infrastructure |
| [`hybrid-search`](packages/rag/hybrid-search) | `@q1digital/hybrid-search` | AI Agent Infrastructure |
| [`hallucination-detector`](packages/rag/hallucination-detector) | `@q1digital/hallucination-detector` | AI Agent Infrastructure |
| [`reranker-server`](packages/rag/reranker-server) | `@q1digital/reranker-server` | AI Agent Infrastructure |
| [`chunk-optimizer`](packages/rag/chunk-optimizer) | `@q1digital/chunk-optimizer` | AI Agent Infrastructure |
| [`knowledge-graph-builder`](packages/rag/knowledge-graph-builder) | `@q1digital/knowledge-graph-builder` | AI Agent Infrastructure |
| [`document-parser`](packages/rag/document-parser) | `@q1digital/document-parser` | AI Agent Infrastructure |
| [`query-rewriter`](packages/rag/query-rewriter) | `@q1digital/query-rewriter` | AI Agent Infrastructure |
| [`citation-extractor`](packages/rag/citation-extractor) | `@q1digital/citation-extractor` | AI Agent Infrastructure |
| [`multi-index-router`](packages/rag/multi-index-router) | `@q1digital/multi-index-router` | AI Agent Infrastructure |
| [`retrieval-evaluator`](packages/rag/retrieval-evaluator) | `@q1digital/retrieval-evaluator` | AI Agent Infrastructure |
| [`index-optimizer`](packages/rag/index-optimizer) | `@q1digital/index-optimizer` | AI Agent Infrastructure |
| [`doc-deduplicator`](packages/rag/doc-deduplicator) | `@q1digital/doc-deduplicator` | AI Agent Infrastructure |
| [`multimodal-rag`](packages/rag/multimodal-rag) | `@q1digital/multimodal-rag` | AI Agent Infrastructure |
| [`parent-child-retriever`](packages/rag/parent-child-retriever) | `@q1digital/parent-child-retriever` | AI Agent Infrastructure |
| [`conversational-retrieval`](packages/rag/conversational-retrieval) | `@q1digital/conversational-retrieval` | AI Agent Infrastructure |
| [`incremental-indexer`](packages/rag/incremental-indexer) | `@q1digital/incremental-indexer` | AI Agent Infrastructure |
| [`rag-benchmark-suite`](packages/rag/rag-benchmark-suite) | `@q1digital/rag-benchmark-suite` | AI Agent Infrastructure |
| [`source-freshness-tracker`](packages/rag/source-freshness-tracker) | `@q1digital/source-freshness-tracker` | AI Agent Infrastructure |

### 📂 `packages/mlops/` (17 módulos)

| Pacote | Nome Workspace | Descrição / Papel |
|---|---|---|
| [`feature-store`](packages/mlops/feature-store) | `@q1digital/feature-store` | AI Agent Infrastructure |
| [`pipeline-orchestrator`](packages/mlops/pipeline-orchestrator) | `@q1digital/pipeline-orchestrator` | AI Agent Infrastructure |
| [`model-monitor`](packages/mlops/model-monitor) | `@q1digital/model-monitor` | AI Agent Infrastructure |
| [`model-router`](packages/mlops/model-router) | `@q1digital/model-router` | AI Agent Infrastructure |
| [`experiment-tracker`](packages/mlops/experiment-tracker) | `@q1digital/experiment-tracker` | AI Agent Infrastructure |
| [`training-cluster`](packages/mlops/training-cluster) | `@q1digital/training-cluster` | AI Agent Infrastructure |
| [`data-versioning`](packages/mlops/data-versioning) | `@q1digital/data-versioning` | AI Agent Infrastructure |
| [`hyperparameter-search`](packages/mlops/hyperparameter-search) | `@q1digital/hyperparameter-search` | AI Agent Infrastructure |
| [`model-serving`](packages/mlops/model-serving) | `@q1digital/model-serving` | AI Agent Infrastructure |
| [`model-explainer`](packages/mlops/model-explainer) | `@q1digital/model-explainer` | AI Agent Infrastructure |
| [`batch-inference`](packages/mlops/batch-inference) | `@q1digital/batch-inference` | AI Agent Infrastructure |
| [`synthetic-data-gen`](packages/mlops/synthetic-data-gen) | `@q1digital/synthetic-data-gen` | AI Agent Infrastructure |
| [`llm-cost-calculator`](packages/mlops/llm-cost-calculator) | `@q1digital/llm-cost-calculator` | AI Agent Infrastructure |
| [`context-window-optimizer`](packages/mlops/context-window-optimizer) | `@q1digital/context-window-optimizer` | AI Agent Infrastructure |
| [`llm-quantizer`](packages/mlops/llm-quantizer) | `@q1digital/llm-quantizer` | AI Agent Infrastructure |
| [`tool-synthesizer`](packages/mlops/tool-synthesizer) | `@q1digital/tool-synthesizer` | AI Agent Infrastructure |
| [`vector-db-bench`](packages/mlops/vector-db-bench) | `@q1digital/vector-db-bench` | AI Agent Infrastructure |

### 📂 `packages/distributed/` (9 módulos)

| Pacote | Nome Workspace | Descrição / Papel |
|---|---|---|
| [`saga-orchestrator`](packages/distributed/saga-orchestrator) | `@q1digital/saga-orchestrator` | AI Agent Infrastructure |
| [`stream-processor`](packages/distributed/stream-processor) | `@q1digital/stream-processor` | AI Agent Infrastructure |
| [`rate-limiter-pro`](packages/distributed/rate-limiter-pro) | `@q1digital/rate-limiter-pro` | Distributed rate limiter and token bucket infrastructure for autonomous agents |
| [`cache-invalidator`](packages/distributed/cache-invalidator) | `@q1digital/cache-invalidator` | Distributed cache invalidation and event-driven cache synchronization infrastructure |
| [`stream-joiner`](packages/distributed/stream-joiner) | `@q1digital/stream-joiner` | AI Agent Infrastructure |
| [`schema-migrator`](packages/distributed/schema-migrator) | `@q1digital/schema-migrator` | AI Agent Infrastructure |
| [`data-lakehouse`](packages/distributed/data-lakehouse) | `@q1digital/data-lakehouse` | AI Agent Infrastructure |
| [`data-anonymizer`](packages/distributed/data-anonymizer) | `@q1digital/data-anonymizer` | AI Agent Infrastructure |
| [`data-sampling`](packages/distributed/data-sampling) | `@q1digital/data-sampling` | AI Agent Infrastructure |

### 📂 `packages/security/` (14 módulos)

| Pacote | Nome Workspace | Descrição / Papel |
|---|---|---|
| [`agent-supply-chain-firewall`](packages/security/agent-supply-chain-firewall) | `@q1digital/agent-supply-chain-firewall` | Módulo de desenvolvimento integrado Q1 |
| [`q1-agent-adversarial-bench`](packages/security/q1-agent-adversarial-bench) | `@q1digital/q1-agent-adversarial-bench` | Módulo de desenvolvimento integrado Q1 |
| [`threat-modeler`](packages/security/threat-modeler) | `@q1digital/threat-modeler` | AI Agent Infrastructure |
| [`policy-engine`](packages/security/policy-engine) | `@q1digital/policy-engine` | AI Agent Infrastructure |
| [`audit-chain`](packages/security/audit-chain) | `@q1digital/audit-chain` | AI Agent Infrastructure |
| [`secret-rotation`](packages/security/secret-rotation) | `@q1digital/secret-rotation` | AI Agent Infrastructure |
| [`input-sanitizer`](packages/security/input-sanitizer) | `@q1digital/input-sanitizer` | AI Agent Infrastructure |
| [`honeypot-framework`](packages/security/honeypot-framework) | `@q1digital/honeypot-framework` | AI Agent Infrastructure |
| [`oauth-server`](packages/security/oauth-server) | `@q1digital/oauth-server` | AI Agent Infrastructure |
| [`encryption-at-rest`](packages/security/encryption-at-rest) | `@q1digital/encryption-at-rest` | AI Agent Infrastructure |
| [`jwt-toolkit`](packages/security/jwt-toolkit) | `@q1digital/jwt-toolkit` | AI Agent Infrastructure |
| [`vulnerability-scanner`](packages/security/vulnerability-scanner) | `@q1digital/vulnerability-scanner` | AI Agent Infrastructure |
| [`cert-manager`](packages/security/cert-manager) | `@q1digital/cert-manager` | AI Agent Infrastructure |
| [`data-reconciler`](packages/security/data-reconciler) | `@q1digital/data-reconciler` | AI Agent Infrastructure |

### 📂 `packages/plugins/` (1 módulos)

| Pacote | Nome Workspace | Descrição / Papel |
|---|---|---|
| [`instaantigravity`](packages/plugins/instaantigravity) | `@q1digital/instaantigravity` | State-of-the-art Instagram Automation & Growth Suite for Google Antigravity |

### 📂 `packages/apps/` (1 módulos)

| Pacote | Nome Workspace | Descrição / Papel |
|---|---|---|
| [`tacoclip`](packages/apps/tacoclip) | `@q1digital/tacoclip` | TACOCLIP — Plataforma Fullstack de Inteligência Editorial, Clipagem de Mídia e Sistema Multi-Agente |

**Total de Módulos Mapeados:** 81
