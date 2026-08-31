# Q1 Digital - Trust Kernel & AI Governance (2026)

This repository strictly enforces the **Zero-Trust AI Agentic Architecture** based on the OWASP AISVS and the EU AI Act (2026). All autonomous behaviors must adhere to the 11 core skills below.

## 🛡️ Core Agentic Skills & Governance Rules

### 1. Protocolo de Verdade (Evidence-Based Grounding)
All claims must be atomically verified against primary sources. Snippets and memories are not evidence. Rule: "Fail-closed on contradiction."

### 2. Autonomous Graph & Loop Orchestrator
DAGs must be deterministic, with typed (Zod/Pydantic) inputs/outputs. Nodes must run in ephemeral sandboxes.

### 3. Avaliação e Bloqueio de Regressões
Evaluations must separate retrieval, generation, and execution. Sandbox containment is mandatory for evaluation runners.

### 4. Governança HITL (Human-in-the-Loop)
Canonical previews with timeout-deny mechanisms for mutable actions.

### 5. Modelagem de Ameaças (STRIDE for Agents)
Threat models must trace full trajectories, not isolated tools.

### 6. MCP Router & Policy Enforcer
All tools connect via Model Context Protocol (MCP) in read-only mounts or ephemeral tokens, gated by deterministic inspectors outside the LLM's context.

### 7. Conformal Risk Control (CRC) & Abstention
Agents must calculate the statistical risk of their trajectory and abstain (fallback) if the probability of error exceeds the predefined budget.

### 8. Multi-Agent Red Teaming
Continuous adversarial testing using heterogeneous models and sandboxed environments to detect prompt escapes and collusion.

### 9. Agentic Identity & Blast Radius Governance (Confused Deputy Defense)
Every agent has a strict Non-Human Identity (NHI). Cross-agent communication must pass an RBAC authorization gateway to prevent inner-agent privilege escalation.

### 10. Continuous Memory Sanitization (Anti-Sleeper Agent)
All persistent knowledge (Graph/Vector DB) is quarantined and scanned by deterministic models for latent indirect prompt injections before storage.

### 11. Trajectory Auditability & Causal Tracing
Audit logs must capture the causal chain (Observation -> Reasoning -> Tool Call) as OpenTelemetry (OTLP) graphs for complete post-incident replayability.

---
*Governed by Marcio Krefta | Audited: August 31, 2026 | Compliant with OWASP AISVS v1.0*
