# Q1 Agent Stack — Catálogo de Skills Auditadas

Inventário oficial das **Skills de Classe Mundial** integradas ao ecossistema do **Q1 Agent Stack** (`@q1digital/q1-agent-stack`) para o **Google Antigravity** e orquestração de agentes autônomos.


### 8. 📰 TACOCLIP Suite (Inteligência Editorial & Clipping de Mídia)
| Skill | Descrição / Diretriz | Pacotes Relacionados |
|---|---|---|
| [`tacoclip`](skills/tacoclip/SKILL.md) | Motor mestre de clipping de mídia, apuração factual e classificação por canais canônicos. | `tacoclip`, `audit-chain` |
| [`tacoclip-territorio`](skills/tacoclip-territorio/SKILL.md) | Delimitação geográfica, mapeamento de veículos regionais e regras de jurisdição. | `tacoclip` |
| [`tacoclip-apuracao`](skills/tacoclip-apuracao/SKILL.md) | Checagem de fontes primárias e classificação em EARNED/SHARED/OWNED/AGENDA/BROADCAST/RELATED/UNMEASURED. | `tacoclip`, `citation-extractor` |
| [`tacoclip-editor`](skills/tacoclip-editor/SKILL.md) | Curação editorial, síntese jornalística e elaboração de briefings executivos com guardrails. | `tacoclip`, `prompt-compiler` |
| [`tacoclip-eval`](skills/tacoclip-eval/SKILL.md) | Avaliação contínua de fidelidade factual, benchmark contra golden datasets e cálculo da taxa livre de alucinação. | `tacoclip`, `agent-evaluator` |

---

## 🏛️ Matriz de Skills por Domínio

### 1. 🔁 Loop & Graph Architecture
| Skill | Descrição / Diretriz | Pacotes Relacionados |
|---|---|---|
| [`loop-graph-architecture`](skills/loop-graph-architecture/SKILL.md) | Contratos Zod estritos, topologia de grafos acíclicos e circuit breakers. | `task-decomposer`, `conversation-state-machine` |
| [`dag-orchestrator-loop-gating`](skills/dag-orchestrator-loop-gating/SKILL.md) | Gating formal de loops em DAGs, resolução de concorrência e hashes SHA-256. | `pipeline-orchestrator`, `plan-executor` |
| [`formal-verification-state-guard`](skills/formal-verification-state-guard/SKILL.md) | Verificação formal de invariantes de estado e mitigação de drift. | `git-native-agent-state`, `agent-runtime` |
| [`review-de-arquitetura`](skills/review-de-arquitetura/SKILL.md) | Auditoria de acoplamento, coesão, invariantes de estado e grafos de agentes. | `task-decomposer`, `agent-runtime` |

### 2. 🤖 Multi-Agent Systems & Swarm Orchestration
| Skill | Descrição / Diretriz | Pacotes Relacionados |
|---|---|---|
| [`multi-agent-swarm-orchestrator`](skills/multi-agent-swarm-orchestrator/SKILL.md) | Consenso, leilão de tarefas, handoffs de contexto e sandboxing. | `swarm-coordinator`, `agent-handoff`, `agent-replay` |
| [`semantic-memory-router`](skills/semantic-memory-router/SKILL.md) | Roteamento semântico entre memórias episódica, factual e procedural. | `agent-memory-index`, `agent-memory` |

### 3. 🧠 Graph RAG, Retrieval & Anti-Alucinação
| Skill | Descrição / Diretriz | Pacotes Relacionados |
|---|---|---|
| [`graph-rag-knowledge-mesh`](skills/graph-rag-knowledge-mesh/SKILL.md) | RAG em grafos de conhecimento, busca híbrida e reranking cross-encoder. | `graph-rag`, `hybrid-search`, `reranker-server` |
| [`anti-hallucination-adversarial-11`](skills/anti-hallucination-adversarial-11/SKILL.md) | 11 regras de auditoria adversarial e checagem de fontes primárias. | `hallucination-detector` |
| [`anti-hallucination-doubt-driven`](skills/anti-hallucination-doubt-driven/SKILL.md) | Verificação de dúvidas e proibição de preenchimento plausível. | `hallucination-detector` |
| [`anti-hallucination-source-driven`](skills/anti-hallucination-source-driven/SKILL.md) | Exigência estrita de fontes primárias antes de qualquer resposta. | `citation-extractor` |
| [`anti-hallucination-structured-output`](skills/anti-hallucination-structured-output/SKILL.md) | Outputs estruturados 100% tipados em Zod/JSON Schema. | `prompt-compiler` |
| [`anti-hallucination-memory-anchor`](skills/anti-hallucination-memory-anchor/SKILL.md) | Ancoragem de fatos e entidades em nós imutáveis de memória. | `agent-memory` |
| [`anti-hallucination-clickup-brain`](skills/anti-hallucination-clickup-brain/SKILL.md) | Validação cruzada de tarefas e especificações com o ClickUp Brain. | `clickup-mcp` |
| [`evals-de-prompt-e-rag`](skills/evals-de-prompt-e-rag/SKILL.md) | Avaliação quantitativa de fidelidade, relevância e conformidade de schemas. | `hallucination-detector`, `graph-rag` |
| [`anti-hallucination-provider-playbook`](skills/anti-hallucination-provider-playbook/SKILL.md) | Playbook de mitigação de alucinações específico por provedor (Claude, OpenAI, Gemini). | `hallucination-detector`, `model-router` |
| [`context-window-engineering`](skills/context-window-engineering/SKILL.md) | Engenharia e compressão de janela de contexto para retenção de fatos críticos. | `context-window-optimizer`, `chunk-optimizer` |

### 4. ⚙️ MLOps, Qualidade & Resiliência Distribuída
| Skill | Descrição / Diretriz | Pacotes Relacionados |
|---|---|---|
| [`mlops-feature-pipeline-guard`](skills/mlops-feature-pipeline-guard/SKILL.md) | Point-in-time correctness, feature store e roteamento por custo/latência. | `feature-store`, `model-router`, `model-monitor` |
| [`distributed-saga-resilience`](skills/distributed-saga-resilience/SKILL.md) | Sagas distribuídas, compensações atômicas e coerência de cache. | `saga-orchestrator`, `stream-processor`, `rate-limiter-pro` |
| [`distributed-rate-mesh`](skills/distributed-rate-mesh/SKILL.md) | Malha distribuída de controle de taxa e proteção contra rate limits. | `agent-rate-controller`, `rate-limiter-pro` |
| [`eval-harness-golden`](skills/eval-harness-golden/SKILL.md) | Harness de avaliação com datasets golden versionados e scores reprodutíveis. | `rag-benchmark-suite`, `agent-evaluator` |
| [`llm-as-judge-calibrated`](skills/llm-as-judge-calibrated/SKILL.md) | Avaliação calibrada com LLM-as-a-judge para alinhamento sem viés de posição. | `agent-evaluator`, `model-monitor` |
| [`llm-cost-engineering`](skills/llm-cost-engineering/SKILL.md) | Engenharia de custo para sistemas com LLM: prompt caching, poda de contexto, batching e budget com corte. | `brain-ensemble-maximizer`, `context-window-engineering` |
| [`llm-observability-tracing`](skills/llm-observability-tracing/SKILL.md) | Observabilidade e tracing específico para LLM: trace_id, replayabilidade, span-level tracking e custo por tarefa. | `agent-telemetry`, `agent-replay` |

### 5. 🔒 Segurança, DevSecOps & Automação
| Skill | Descrição / Diretriz | Pacotes Relacionados |
|---|---|---|
| [`agent-supply-chain-security`](skills/agent-supply-chain-security/SKILL.md) | Firewall de ferramentas MCP, audit chain imutável e testes de estresse. | `agent-supply-chain-firewall`, `audit-chain` |
| [`preflight-de-seguranca`](skills/preflight-de-seguranca/SKILL.md) | Modelagem STRIDE, gates fail-closed, isolamento de fronteiras de confiança. | `agent-supply-chain-firewall` |
| [`code-review-estrito`](skills/code-review-estrito/SKILL.md) | Revisão técnica estrita de invariantes, concorrência, tipos e segurança. | `git-native-agent-state` |
| [`pii-guard-lgpd`](skills/pii-guard-lgpd/SKILL.md) | Proteção e minimização de dados pessoais sob a LGPD (Lei 13.709/2018), pseudonimização determinística e mapa reverso seguro. | `preflight-de-seguranca`, `tool-use-guardrails` |
| [`prompt-injection-defense`](skills/prompt-injection-defense/SKILL.md) | Defesa em camadas contra jailbreaks, injeção indireta de prompts e vazamento de dados. | `agent-supply-chain-firewall`, `input-sanitizer` |
| [`tool-use-guardrails`](skills/tool-use-guardrails/SKILL.md) | Guardrails estritos para execução determinística de ferramentas e chamadas de API. | `agent-sandbox`, `agent-runtime` |
| [`self-healing-ci-remediation`](skills/self-healing-ci-remediation/SKILL.md) | Auto-recuperação e correção autônoma de falhas de pipeline CI/CD. | `github-clickup-auto-healer` |
| [`n8n-deterministic-workflow-guard`](skills/n8n-deterministic-workflow-guard/SKILL.md) | Validação de workflows determinísticos no n8n com schemas estritos. | `n8n` |
| [`n8n-mcp-agentic-bridge`](skills/n8n-mcp-agentic-bridge/SKILL.md) | Ponte bidirecional entre agentes Antigravity e nodes do n8n. | `mcp` |
| [`instaantigravity-automation-engine`](skills/instaantigravity-automation-engine/SKILL.md) | Automação ética e segura para Instagram via Meta Graph API. | `instaantigravity` |
| [`clickup-brain-dev-suite`](skills/clickup-brain-dev-suite/SKILL.md) | Suíte de desenvolvimento integrada ao ClickUp Brain (specs, RCA, testes de risco). | `clickup-mcp`, `task-decomposer` |
| [`extracao-e-auditoria`](skills/extracao-e-auditoria/SKILL.md) | Extração profunda de repositórios e auditoria estática em 5 gates sincronizada com o ClickUp Brain. | `audit-chain`, `github-clickup-auto-healer` |

### 6. 🚀 Frontier Elite (Supra-Frontier Reasoning & Neuro-Symbolic Governance)
| Skill | Descrição / Diretriz | Pacotes Relacionados |
|---|---|---|
| [`cognitive-verifier-tree`](skills/cognitive-verifier-tree/SKILL.md) | Raciocínio Tree-of-Thought (ToT) neuro-simbólico com Monte Carlo Tree Search (MCTS) e ancoragem formal. | `task-decomposer`, `agent-runtime` |
| [`adversarial-redteam-probe`](skills/adversarial-redteam-probe/SKILL.md) | Fuzzing adversarial autônomo, defesa contra jailbreak multi-turno e sanitização zero-trust. | `agent-supply-chain-firewall`, `input-sanitizer` |
| [`recursive-subgoal-decomposer`](skills/recursive-subgoal-decomposer/SKILL.md) | Decomposição topológica em DAG com verificação formal de aciclicidade (Kahn) e orçamento atômico. | `task-decomposer`, `pipeline-orchestrator` |
| [`dynamic-context-pruner-v2`](skills/dynamic-context-pruner-v2/SKILL.md) | Poda semântica de KV-cache guiada por densidade de informação e proteção anti-deriva. | `context-window-optimizer`, `chunk-optimizer` |
| [`deterministic-self-healing-loop`](skills/deterministic-self-healing-loop/SKILL.md) | Auto-remediação em runtime com análise em nível de AST, rollback cirúrgico e circuit breaker (max 3). | `github-clickup-auto-healer`, `debugger` |
| [`cross-model-consensus-judge`](skills/cross-model-consensus-judge/SKILL.md) | Tribunal multi-modelo calibrado (síntese Opus 5 / Fable 5.1 / Astra 6) com arbitragem cega e veto formal. | `agent-evaluator`, `model-monitor` |

### 7. 📸 Instagram Pro Suite (Plataforma & Automação)
| Skill | Descrição / Diretriz | Pacotes Relacionados |
|---|---|---|
| [`instagram-analytics-advisor`](packages/plugins/instaantigravity/.agents/plugins/instagram-pro/skills/instagram-analytics-advisor/SKILL.md) | Consultoria e inteligência preditiva de engajamento via Meta Graph API. | `instaantigravity` |
| [`instagram-creator-assistant`](packages/plugins/instaantigravity/.agents/plugins/instagram-pro/skills/instagram-creator-assistant/SKILL.md) | Assistência criativa multivariada e roteirização orientada a retenção. | `instaantigravity` |
| [`instagram-messaging-handler`](packages/plugins/instaantigravity/.agents/plugins/instagram-pro/skills/instagram-messaging-handler/SKILL.md) | Roteador e processador determinístico de mensagens e DMs. | `instaantigravity` |
| [`instagram-moderation-sentinel`](packages/plugins/instaantigravity/.agents/plugins/instagram-pro/skills/instagram-moderation-sentinel/SKILL.md) | Sentinela de moderação e triagem ética de comentários em tempo real. | `instaantigravity` |

---

**Total de Skills Canônicas:** 55 (35 Validadas com Comportamento Provado, 20 Estruturalmente Verificadas)

