# Architecture Decision Record

## Overview

This document captures the key architectural decisions made in this project,
their rationale, alternatives considered, and trade-offs accepted.

---

## ADR-001: Strategy Pattern over Graph DSL

**Status**: Accepted
**Date**: 2026-07-01

### Context

Multi-agent systems need to define how agents interact. The two dominant
approaches are:
1. **Graph DSL** (LangGraph style): Define nodes and edges explicitly
2. **Strategy Pattern**: Select a pre-built execution pattern

### Decision

We use the Strategy Pattern with four built-in strategies: sequential,
parallel, DAG, and consensus.

### Rationale

- **80% of use cases** fit one of four patterns. Graph DSLs add complexity
  for the common case.
- Strategies are **composable**: a sequential chain can contain a parallel
  sub-step by nesting orchestrators.
- **Testability**: Each strategy is a pure function (agents in, result out)
  that can be unit tested in isolation.
- **Readability**: `strategy: 'sequential'` communicates intent immediately.
  A 50-line graph definition does not.

### Trade-offs

- Complex DAGs with conditional branching require the `dag` strategy with
  explicit dependency declarations, which is more verbose than a visual graph.
- No visual editor. Users who want drag-and-drop should use LangGraph.

---

## ADR-002: Circuit Breakers at Agent Level

**Status**: Accepted
**Date**: 2026-07-01

### Context

LLM APIs are unreliable. They timeout, rate limit, and occasionally return
garbage. The system needs fault tolerance.

### Decision

Each agent has an independent circuit breaker with three states:
closed (normal), open (failing, reject fast), half-open (testing recovery).

### Rationale

- **Agent-level granularity**: If Groq is down but OpenAI is up, only
  Groq-backed agents trip. The pipeline continues with fallbacks.
- **Fast failure**: An open circuit returns immediately instead of waiting
  for a 30s timeout. This keeps total pipeline latency bounded.
- **Self-healing**: The half-open state automatically tests recovery
  without manual intervention.

### Alternatives Considered

1. **Global retry with backoff**: Simpler but doesn't isolate failures.
   One bad agent blocks the entire pipeline.
2. **External circuit breaker (Istio/Envoy)**: Requires infrastructure.
   We want library-level resilience.

### Trade-offs

- Memory overhead: Each agent maintains its own failure counter and timer.
  Negligible for < 100 agents, may need optimization for massive DAGs.
- Configuration complexity: Each agent can have different thresholds.
  Sensible defaults reduce this burden.

---

## ADR-003: Zod for Output Validation

**Status**: Accepted
**Date**: 2026-07-02

### Context

LLM outputs are non-deterministic. When Agent A passes output to Agent B,
we need guarantees about the shape of that data.

### Decision

Every agent declares its output schema using Zod. The orchestrator validates
outputs before passing them downstream.

### Rationale

- **Compile-time type inference**: Zod schemas produce TypeScript types
  automatically. No duplication between runtime validation and static types.
- **Rich error messages**: When validation fails, Zod tells you exactly
  which field failed and why. This feeds into retry prompts.
- **Composable**: Schemas can extend, merge, and transform. Agent B can
  declare that it accepts Agent A's output schema directly.

### Alternatives Considered

1. **JSON Schema**: Language-agnostic but no TypeScript type inference.
   Requires a separate code generation step.
2. **TypeBox**: Good performance but smaller ecosystem and less ergonomic
   for complex schemas.
3. **No validation (trust the LLM)**: Unacceptable for production. A single
   malformed output cascades errors through the entire pipeline.

### Trade-offs

- Runtime dependency: Zod adds ~50KB to the bundle. Acceptable for a
  server-side library.
- Schema definition overhead: Every agent needs a schema. This is intentional:
  it forces explicit contracts between agents.

---

## ADR-004: Provider Adapter Pattern

**Status**: Accepted
**Date**: 2026-07-03

### Context

The framework must support multiple LLM providers (Groq, OpenAI, Anthropic)
with the ability to switch providers per-agent.

### Decision

Providers implement a common interface. The model string format
`provider/model-name` (e.g., `groq/llama-3.1-70b`) determines which
adapter handles the request.

### Rationale

- **No vendor lock-in**: Switch models by changing a string, not rewriting
  integration code.
- **Optimized per provider**: Each adapter handles provider-specific features
  (Groq's speed metrics, OpenAI's tool calling, Anthropic's XML mode).
- **Testable**: Mock providers for testing without API calls.

### Trade-offs

- Lowest common denominator risk: The common interface can't expose every
  provider-specific feature. Solution: adapters expose both the common
  interface and provider-specific extensions.
- Configuration sprawl: Each provider has different auth, rate limits, and
  options. Centralized config with per-provider sections mitigates this.

---

## ADR-005: Event-Driven Observability

**Status**: Accepted
**Date**: 2026-07-05

### Context

Users need visibility into what's happening inside the orchestrator:
which agents ran, how long they took, token consumption, failures.

### Decision

The orchestrator extends EventEmitter and emits structured events at
every lifecycle point. A built-in Tracer collects these into span trees.

### Rationale

- **Decoupled**: Observability is opt-in. If you don't subscribe to events,
  zero overhead.
- **Extensible**: Users can pipe events to their own logging, APM, or
  alerting systems.
- **Trace format**: Span trees are compatible with OpenTelemetry's mental
  model, making future OTel integration straightforward.

### Alternatives Considered

1. **Built-in OpenTelemetry**: Heavy dependency, complex setup. Most users
   don't need full OTel for a single library.
2. **Console logging**: Not structured, not programmatically consumable.
3. **Return traces only**: Doesn't support real-time monitoring of long
   running pipelines.

### Trade-offs

- EventEmitter is synchronous in Node.js. Event handlers that do heavy work
  can block the pipeline. Documentation warns against this.
- Memory: Span trees grow with pipeline complexity. Auto-cleanup after
  export prevents unbounded growth.

---

## ADR-006: TypeScript-First, No Python

**Status**: Accepted
**Date**: 2026-07-01

### Context

Most AI/ML frameworks are Python-first. This project deliberately targets
TypeScript/Node.js.

### Decision

TypeScript is the only supported language. No Python bindings planned.

### Rationale

- **Target audience**: Backend developers building production AI features
  in existing TypeScript/Node.js stacks. They shouldn't need a Python
  sidecar for agent orchestration.
- **Type safety at boundaries**: Multi-agent systems have many interfaces
  between components. TypeScript catches shape mismatches at compile time.
- **Deployment story**: Node.js runs everywhere (serverless, edge, containers)
  without the complexity of Python environments, venvs, and package conflicts.
- **Ecosystem**: The JS/TS ecosystem has mature tooling for HTTP, streaming,
  and real-time applications that agents need.

### Trade-offs

- No access to PyTorch/HuggingFace directly. This library orchestrates
  API-based models, not local inference. For local models, use a Python
  service behind an HTTP interface.
- Smaller AI community in TS. We're intentionally serving an underserved
  niche.
