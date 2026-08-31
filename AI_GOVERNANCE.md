# Q1 Digital - Trust Kernel & AI Governance (2026)

This repository strictly enforces the **Zero-Trust AI Agentic Architecture** based on the OWASP AISVS and the EU AI Act (2026). All autonomous behaviors must adhere to the 8 core skills below.

## 🛡️ Core Agentic Skills & Governance Rules

### 1. Protocolo de Verdade (Evidence-Based Grounding)
All claims must be atomically verified against primary sources. Snippets and memories are not evidence. Rule: "Fail-closed on contradiction."

### 2. Autonomous Graph & Loop Orchestrator
DAGs must be deterministic, with typed (Zod/Pydantic) inputs/outputs. Nodes must run in ephemeral sandboxes.

### 3. Avaliação e Bloqueio de Regressões
Evaluations must separate retrieval, generation, and execution. Sandbox containment is mandatory for evaluation runners. (Inspired by [NVIDIA Skills](https://github.com/NVIDIA/skills) - CC-BY-4.0. Modifications applied for Agentic Security).

### 4. Governança HITL (Human-in-the-Loop)
Canonical previews with timeout-deny mechanisms for mutable actions. (Inspired by [Agent Skills](https://github.com/agentskills/agentskills) - Apache-2.0. Modifications applied).

### 5. Modelagem de Ameaças (STRIDE for Agents)
Threat models must trace full trajectories, not isolated tools. (Inspired by [Skilldrop](https://github.com/sananthanarayan/skilldrop) - MIT. Modifications applied).

### 6. MCP Router & Policy Enforcer
All tools connect via Model Context Protocol (MCP) in read-only mounts or ephemeral tokens, gated by deterministic inspectors outside the LLM's context.

### 7. Conformal Risk Control (CRC) & Abstention
Agents must calculate the statistical risk of their trajectory and abstain (fallback) if the probability of error exceeds the predefined budget.

### 8. Multi-Agent Red Teaming
Continuous adversarial testing using heterogeneous models and sandboxed environments to detect prompt escapes and collusion.

---
*Governed by Marcio Krefta | Audited: August 31, 2026*
