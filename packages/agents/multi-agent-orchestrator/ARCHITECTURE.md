# Architecture

This document describes the system topology, the boundaries between application
logic and model inference, the observability schema, and the architectural
decisions behind them.

It is written for someone who needs to extend or operate this system, not for
someone evaluating whether to star it.

---

## 1. Design Principles

| Principle | Consequence in this codebase |
|-----------|------------------------------|
| **The model is a dependency, not the application** | Orchestration logic contains zero provider-specific code. Providers are interchangeable behind `Provider`. |
| **Failure is a state, not an exception** | Every agent outcome is a discriminated union. There is no path where a provider error becomes an unhandled rejection. |
| **Execution order is declarative** | Order lives in a `Strategy`, not in imperative `await` chains. Changing topology does not touch agent definitions. |
| **No agent grades its own work** | Validation and judging always run in a separate agent with a separate prompt and, where practical, a separate model. |
| **Unvalidated model output never crosses a boundary** | Output passes a schema gate before entering application state, another agent, or persistence. |
| **Observability is structural, not additive** | Spans are emitted by the orchestrator itself. You cannot run an agent without producing a trace. |

---

## 2. System Topology

```
                        ┌───────────────────────────────┐
                        │      Application Layer        │
                        │  (owns business rules, never  │
                        │   talks to a provider SDK)    │
                        └───────────────┬───────────────┘
                                        │  AgentSpec[] + Strategy
                                        ▼
┌───────────────────────────────────────────────────────────────────────┐
│                          Orchestrator (core)                          │
│                                                                       │
│   ┌─────────────┐   ┌──────────────┐   ┌───────────────────────────┐  │
│   │  Strategy   │──▶│    Agent     │──▶│      Schema Gate          │  │
│   │  resolver   │   │  invocation  │   │  (Zod validate + repair)  │  │
│   └─────────────┘   └──────┬───────┘   └─────────────┬─────────────┘  │
│         │                  │                         │                │
│         │                  ▼                         │                │
│         │          ┌──────────────┐                  │                │
│         │          │   Circuit    │                  │                │
│         │          │   Breaker    │                  │                │
│         │          │  (per agent) │                  │                │
│         │          └──────┬───────┘                  │                │
│         │                 │                          │                │
│         ▼                 ▼                          ▼                │
│   ┌───────────────────────────────────────────────────────────────┐   │
│   │                      State Manager                            │   │
│   │        (immutable step log, context propagation)              │   │
│   └───────────────────────────────────────────────────────────────┘   │
└──────────────────────────────┬────────────────────────────────────────┘
                               │
              ┌────────────────┴────────────────┐
              ▼                                 ▼
   ┌─────────────────────┐          ┌──────────────────────────┐
   │  Provider Registry  │          │   Observability Layer    │
   │                     │          │                          │
   │  fallback chain     │          │  Tracer  → span tree     │
   │  health probes      │          │  Metrics → tokens/cost   │
   │  ┌───────────────┐  │          │  Events  → typed hooks   │
   │  │ Anthropic     │  │          └────────────┬─────────────┘
   │  │ OpenAI        │  │                       │
   │  │ Google        │  │                       ▼
   │  └───────────────┘  │          ┌──────────────────────────┐
   └─────────────────────┘          │  OTel / LangSmith export │
                                    └──────────────────────────┘
```

### Layer contract

| Layer | May depend on | Must never depend on |
|-------|---------------|----------------------|
| Application | `Orchestrator`, `AgentSpec`, `Strategy` | Provider SDKs, prompt strings of other agents |
| Orchestrator core | `Provider` interface, `Strategy` interface, `StateManager` | A concrete provider, a concrete model name |
| Strategies | `AgentSpec`, `StateManager` | Provider SDKs, HTTP clients |
| Providers | Vendor SDK, `Provider` interface | `Orchestrator`, strategies, application types |
| Observability | Span/metric primitives | Business semantics of any agent |

This is the boundary that keeps the system testable. Strategies are unit-testable
with a stub `Provider` that returns fixtures, with no network and no API key.

---

## 3. Execution Topologies

### 3.1 Sequential (pipeline)

```
input ──▶ [classifier] ──▶ [responder] ──▶ [reviewer] ──▶ output
              │                 │               │
              └── context ──────┴───────────────┘
```

Use when each stage genuinely needs the previous stage's output. Latency is the
sum of all stages, so this is the most expensive topology in wall-clock time.

**Failure semantics:** a stage failure aborts downstream stages by default,
because a downstream stage receiving a missing or partial upstream result will
produce confident nonsense. Configurable via `onStageFailure`.

### 3.2 Parallel (fan-out / fan-in)

```
            ┌──▶ [summarizer] ──┐
input ──────┼──▶ [extractor]  ──┼──▶ aggregate ──▶ output
            └──▶ [classifier] ──┘
```

Use when agents are independent. Latency is the slowest agent, not the sum.

**Failure semantics:** partial success is a first-class result. The aggregator
receives successful outputs plus structured errors for the rest, and decides
whether the partial set is sufficient. Silently dropping failures here is how
an aggregate ends up summarizing three of five documents while claiming five.

### 3.3 DAG (dependency graph)

```
        ┌──▶ [enrich]  ──┐
[extract]                 ├──▶ [merge] ──▶ output
        └──▶ [validate] ──┘
```

Generalizes both of the above. Nodes are layered by **longest** path from a
root, then each layer executes in parallel. Longest path, not shortest: a node
must wait for its slowest-to-become-available dependency.

Cycles are rejected at plan time, not discovered at run time.

### 3.4 Consensus (voting)

```
            ┌──▶ [solver A] ──┐
question ───┼──▶ [solver B] ──┼──▶ quorum ──▶ output + agreement score
            └──▶ [solver C] ──┘
```

Use when correctness matters more than cost and the task has a checkable answer.

**Interpretation caveat, stated explicitly:** consensus measures *agreement*, not
*correctness*. Three instances of the same model sharing the same bias will agree
confidently and be wrong together. To make agreement informative, vary the
model, the prompt framing, or both. The agreement score is exported precisely so
that low agreement can be treated as a signal to escalate rather than hidden
behind a majority vote.

---

## 4. Anti-Hallucination Architecture

Hallucination is treated as a **boundary-crossing problem**, not a prompting
problem. The defence is structural: unvalidated text is never allowed to become
application state.

```
  Agent output (untrusted text)
            │
            ▼
  ┌───────────────────────┐
  │ 1. Schema Gate        │  Zod parse. Fail → repair loop with the
  │    (structural)       │  specific validation error, bounded attempts.
  └──────────┬────────────┘
             ▼
  ┌───────────────────────┐
  │ 2. Grounding Check    │  Are the claims supported by the inputs the
  │    (factual)          │  agent was actually given?
  └──────────┬────────────┘
             ▼
  ┌───────────────────────┐
  │ 3. Judge Agent        │  Separate agent, separate prompt, ideally a
  │    (qualitative)      │  different model. Never self-review.
  └──────────┬────────────┘
             ▼
  ┌───────────────────────┐
  │ 4. Explicit Failure   │  Below threshold → typed failure, not a
  │    Schema             │  degraded answer presented as a good one.
  └───────────────────────┘
```

### Why a repair loop instead of a plain retry

An identical retry produces an identical failure, because the model received no
new information. The repair prompt contains the field path and the expected
type, which is exactly the information required to fix the output. Repair
attempts are budgeted **separately** from transport retries, since malformed
output and a 503 fail for unrelated reasons and a shared budget lets one starve
the other.

### Failure taxonomy

| Class | Example | Retriable | Surfaced to caller as |
|-------|---------|-----------|-----------------------|
| `SCHEMA_INVALID` | Output is not valid against the declared schema after repair budget | No | `AgentFailure` with validation errors |
| `GROUNDING_FAILED` | Claims not supported by provided context | No | `AgentFailure` with unsupported claims |
| `JUDGE_REJECTED` | Judge score below threshold | No | `AgentFailure` with rubric breakdown |
| `PROVIDER_TRANSIENT` | 502, 503, timeout on an idempotent call | Yes | Retried, then fallback provider |
| `PROVIDER_TERMINAL` | 400, 401, 404 | No | `AgentFailure`, circuit unaffected |
| `CIRCUIT_OPEN` | Provider already failing above threshold | No | Immediate fallback, no request issued |
| `BUDGET_EXHAUSTED` | Token, cost, or wall-clock ceiling hit | No | `RunHalted` with spend to date |

Every one of these is representable in the return type. None of them is thrown
as an unhandled error.

---

## 5. Model Context Protocol (MCP) Integration

MCP is used as the **tool interoperability boundary**. Agents do not embed tool
implementations; they consume tools advertised by MCP servers.

```
┌──────────────────┐        JSON-RPC 2.0        ┌────────────────────┐
│   Orchestrator   │◀──────────────────────────▶│    MCP Server(s)   │
│                  │                            │                    │
│  ┌────────────┐  │  tools/list                │  ┌──────────────┐  │
│  │ MCP Client │──┼──▶ discover capabilities   │  │ tool handlers│  │
│  │  adapter   │  │                            │  └──────────────┘  │
│  └─────┬──────┘  │  tools/call                │  ┌──────────────┐  │
│        │         │──▶ invoke with validated   │  │  resources   │  │
│        │         │    arguments               │  └──────────────┘  │
│        ▼         │                            └────────────────────┘
│  ┌────────────┐  │
│  │ Permission │  │  Deny-by-default allow-list, evaluated before
│  │    Gate    │  │  any tools/call leaves the process.
│  └────────────┘  │
└──────────────────┘
```

### Why MCP rather than bespoke tool registration

| Concern | Bespoke tools | MCP |
|---------|---------------|-----|
| Tool reuse across projects | Copy-paste the handler | Point at the same server |
| Schema drift | Two sources of truth | Server advertises the schema |
| Process isolation | Tool runs in-process | Server can be a separate process |
| Third-party tools | Write an adapter each time | Any compliant server works |

### Operating rules

1. **Tool arguments are validated against the advertised schema before the call.**
   The model produced them, so they are untrusted input.
2. **The permission gate is deny-by-default.** A newly discovered tool is not
   callable until it is allow-listed.
3. **The gate is a policy boundary, not a security boundary.** An MCP server
   executes real code. Argument validation stops accidents and prompt-injected
   misuse of legitimate tools; it does not contain a malicious server. Untrusted
   servers require process or container isolation.
4. **Under stdio transport, logs go to stderr.** stdout carries the JSON-RPC
   stream and any stray write corrupts the protocol.

---

## 6. Observability Schema

Tracing is emitted by the orchestrator, so it cannot be forgotten at a call site.

### Span hierarchy

```
run                                    (root span)
├── strategy:sequential
│   ├── agent:classifier
│   │   ├── provider:anthropic.complete
│   │   ├── schema_gate.validate
│   │   └── (repair attempt 1)          ← only present when validation failed
│   ├── agent:responder
│   │   └── provider:anthropic.complete
│   └── agent:reviewer
│       ├── provider:openai.complete    ← different model, deliberately
│       └── judge.score
└── metrics.finalize
```

### Required span attributes

| Attribute | Type | Why it is mandatory |
|-----------|------|---------------------|
| `run.id` | string | Correlates every span, metric, and log line of one execution |
| `agent.role` | string | The unit of analysis when debugging behaviour |
| `provider.name` | string | Answers "was this the fallback?" without inference |
| `model.id` | string | Behaviour changes between model versions |
| `tokens.input` / `tokens.output` | number | Cost attribution and context-growth diagnosis |
| `cost.usd` | number | Computed at completion, not estimated at request time |
| `outcome` | enum | One of the failure taxonomy values in §4 |
| `attempt` | number | Distinguishes a slow call from three retried calls |

### Redaction

Prompts and outputs may contain PII. The tracer applies a redaction pass before
export. Redaction happens **at capture**, not at export, so an unredacted payload
never exists in the buffer that a crash dump could expose.

### Export targets

The tracer emits a provider-agnostic span tree. Exporters adapt it:

- **OpenTelemetry (OTLP)** — for infrastructure-standard tooling
- **LangSmith** — for LLM-specific trace inspection and dataset capture
- **JSON file** — for local debugging and for replay in the eval harness

The JSON exporter is not a convenience feature. Captured traces become eval
fixtures, which is how a production incident turns into a regression test.

---

## 7. Evaluation and CI Regression Gating

### Scorer taxonomy

| Type | Determinism | Cost | Use for |
|------|-------------|------|---------|
| Deterministic | Total | Free | Classification, extraction, schema validity |
| Reference-based | Total, given references | Cheap | Similarity against gold outputs |
| LLM-as-judge | Stochastic, requires calibration | Per-call tokens | Open-ended quality, reasoning soundness |
| Human | Authoritative | Expensive | Calibrating judges, resolving disagreement |

Deterministic scorers are used wherever the task admits them. Judges are the
expensive, noisy component and are reserved for what cannot be checked
mechanically.

### Judge calibration is not optional

An uncalibrated judge emits confident numbers of unknown validity. Agreement
against a human-labelled calibration set converts the judge from an oracle into
an instrument with a known error rate. If agreement is poor, the judge's scores
do not gate anything.

### Statistical honesty

Comparing two runs requires more than comparing two means.

- **Bootstrap percentile intervals**, not t-tests. Agent scores are bounded,
  frequently bimodal, and skewed, so normality assumptions do not hold.
- **Paired comparison.** Both configurations run the same dataset, so per-example
  difficulty variance cancels and the test gains sensitivity at no extra cost.
- **Minimum detectable effect, computed before the run.** If the dataset can only
  resolve an 8% difference, that is worth knowing before spending money on a run
  intended to detect 1%.

### Regression gate

CI distinguishes three cases that naive diffing conflates:

| Case | Detection | Action |
|------|-----------|--------|
| Aggregate regression | Mean dropped, interval excludes zero | Fail the build |
| Per-example regression | Mean flat or up, but specific cases broke | Fail the build |
| Noise | Difference inside the confidence interval | Pass |

The second case is the dangerous one. A change that improves ten easy examples
and destroys three critical ones looks positive in aggregate. Averages hide
redistribution, so per-example tracking is what actually catches it.

---

## 8. Security Posture

| Control | Implementation |
|---------|----------------|
| Credentials | Read from environment only. No key is ever written to a file, a log, or a trace attribute. |
| Key rotation | Providers read credentials per-request from the environment, so rotation requires no redeploy. |
| Trace redaction | Applied at capture time, before the span enters the export buffer. |
| Tool permissions | Deny-by-default allow-list, evaluated before dispatch. |
| Path arguments | Canonicalized and symlink-resolved before matching. Prefix matching on raw input is defeated by `../`. |
| Error messages | Provider and database errors are sanitized before reaching a caller or a model. Full detail stays in logs. |
| Dependency surface | No transitive HTTP client of our own. Providers use their vendor SDK. |

**Explicitly out of scope:** this framework does not sandbox tool code. A tool
or MCP server executes with the privileges of its process. Treating the
permission gate as isolation would give operators false confidence, so it is
named a policy gate throughout.

---

## 9. Architectural Decision Records

### ADR-001 — Strategy pattern for execution topology

**Context.** Early prototypes hard-coded execution order inside the orchestrator,
with branching on a `mode` string.

**Decision.** Topology is a `Strategy` object implementing a single `execute`
contract.

**Consequence.** Adding a topology is a new file, not an edit to a growing switch
statement. Strategies are unit-testable against a stub provider with no network.
The cost is one indirection when reading the call path.

---

### ADR-002 — Circuit breaker per agent, not per run

**Context.** A single global breaker opened by one failing provider blocked
agents that were routed to a healthy provider.

**Decision.** Each agent holds its own breaker, keyed by the provider it resolves
to.

**Consequence.** Isolated failure. One degraded provider does not halt the run.
The cost is more breaker state to inspect, which the health endpoint aggregates.

---

### ADR-003 — Rolling-window failure counting

**Context.** A monotonic failure counter never resets, so a provider that failed
five times over a week stayed permanently open.

**Decision.** Failures are timestamped and counted within a configurable rolling
window.

**Consequence.** Only recent failures count toward the threshold. Old, resolved
incidents stop influencing routing.

---

### ADR-004 — Half-open reopens on a single failure

**Context.** Allowing several failures during recovery probing let a still-broken
provider serve user-facing errors while it was being tested.

**Decision.** Any failure during `HALF_OPEN` returns the circuit to `OPEN`
immediately.

**Consequence.** Recovery is slower to confirm and correspondingly safer. Half-open
exists to probe, and a failed probe means the provider is still unhealthy.

---

### ADR-005 — Immutable step log in the state manager

**Context.** Mutating a shared context object made it impossible to reconstruct
what an agent actually received once a later agent had overwritten a field.

**Decision.** State is an append-only log of steps. Context for step *n* is
derived from steps *0..n-1*.

**Consequence.** Full replay and post-hoc debugging become possible, and traces
are exact rather than reconstructed. The cost is memory proportional to run
length, bounded by the run budget.

---

### ADR-006 — Judge agents never share a model instance with the agent under review

**Context.** Self-review produced systematically inflated scores. A model asked
to critique its own output tends to defend it.

**Decision.** Judges run as a separate agent with a separate prompt, and where
cost permits, a different model.

**Consequence.** Scores become informative. The cost is one additional inference
per judged step, which is the point at which judging must be applied selectively
rather than universally.

---

### ADR-007 — Partial success is a representable result

**Context.** Parallel and DAG runs frequently have some successful and some
failed branches. Collapsing that to a boolean forced a choice between discarding
good work and reporting success while data was missing.

**Decision.** Results carry both outputs and structured failures. Aggregators
receive both and decide explicitly.

**Consequence.** No silent data loss. Aggregation logic must handle the partial
case, which is correct: the alternative is a summary that omits a document
without saying so.

---

## 10. Known Limitations

Stated plainly, because a limitation discovered by an operator at 3 AM is worse
than one documented here.

| Limitation | Impact | Mitigation / status |
|------------|--------|---------------------|
| State is in-process | A crash loses run state; no horizontal scaling of a single run | Redis-backed state manager on roadmap |
| No sandboxing of tool code | A malicious tool or MCP server is not contained | Process isolation on roadmap; permission gate is policy only |
| Consensus measures agreement, not truth | Correlated model bias yields confident wrong majorities | Agreement score is exported; vary model and framing |
| Cost figures depend on a pricing registry | Stale pricing yields wrong cost attribution | Registry is updatable at runtime; verify against invoices |
| Judge scores are stochastic | Ungated judges produce unstable CI results | Calibration is required before a judge can gate a build |
| No published benchmarks | Performance claims are unverified | Design targets are labelled as targets, never as measurements |

---

## 11. Extension Points

| To add | Implement | Do not touch |
|--------|-----------|--------------|
| A new provider | `Provider` interface | Strategies, orchestrator core |
| A new topology | `Strategy` interface | Providers, agent definitions |
| A new scorer | `Scorer` interface | Orchestrator, providers |
| A new export target | `SpanExporter` interface | Tracer internals |
| A new tool | An MCP server | Orchestrator core |

If an addition requires editing the orchestrator core, that is a signal the
abstraction is missing a seam. Open an issue rather than widening the core.
