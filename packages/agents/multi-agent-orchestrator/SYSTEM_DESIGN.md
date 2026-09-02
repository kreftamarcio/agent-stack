# System Design

This document derives the architecture from first principles. It is the reasoning
record: what problem is actually being solved, what the invariants are, where the
bottlenecks provably sit, and how the design is falsified if it is wrong.

[ARCHITECTURE.md](ARCHITECTURE.md) states *what* the system is. This document
states *why it could not reasonably be otherwise*.

---

## 1. First-Principles Decomposition

### 1.1 The irreducible problem

Strip away the framing and one property drives every decision:

> **An LLM is a non-deterministic function returning unvalidated text, over a
> network that fails, at a per-call cost, with unbounded latency.**

Every difficulty in this system is a corollary of that sentence. Nothing else
about LLMs matters architecturally.

| Property of the primitive | Forced architectural consequence |
|---------------------------|----------------------------------|
| Non-deterministic | Correctness cannot be asserted by unit test; it must be measured statistically over a dataset |
| Returns unvalidated text | A validation boundary is mandatory before output becomes state |
| Over a failing network | Failure is a normal control-flow path, not an exception |
| Per-call cost | Cost is a first-class resource requiring a budget, like memory |
| Unbounded latency | Every call needs a deadline and a cancellation path |

A framework that does not address all five is a convenience wrapper, not a
substrate.

### 1.2 What multi-agent actually buys

Multi-agent is frequently cargo-culted. The honest justification is narrow:

**Valid reasons to use multiple agents**

1. **Separation of adversarial concerns.** A generator optimizes for producing
   output; a critic optimizes for finding fault. One model instance cannot hold
   both objectives without one dominating. This is the strongest reason and the
   one this framework is built around.
2. **Parallelism over independent subproblems.** Genuine wall-clock reduction
   when subtasks do not depend on each other.
3. **Heterogeneous capability or cost.** Route a trivial classification to a
   cheap model and a hard synthesis to an expensive one.

**Invalid reasons, stated so they can be rejected in review**

1. "More agents means better reasoning." No. It means more sequential
   inferences, more compounding error, and higher cost. A single well-prompted
   call frequently beats a five-agent chain.
2. "Give each agent a persona." Personas are prompt content, not architecture.
3. "It looks sophisticated." This is the actual reason most of the time, and it
   is not an architectural justification.

**Design rule derived from this:** the framework must make single-agent execution
as ergonomic as multi-agent, so that topology is chosen on merit rather than
because the framework rewards complexity.

### 1.3 Error compounding: the mathematical constraint on chain length

For a sequential pipeline of `n` agents where each stage independently succeeds
with probability `p`:

```
P(pipeline success) = p^n
```

| `p` per stage | n=3 | n=5 | n=10 |
|---------------|-----|-----|------|
| 0.99 | 0.970 | 0.951 | 0.904 |
| 0.95 | 0.857 | 0.774 | 0.599 |
| 0.90 | 0.729 | 0.590 | 0.349 |

A ten-stage pipeline of 90%-reliable agents fails **two runs in three**. This is
not a tuning problem; it is arithmetic.

Two consequences fall directly out of it:

1. **Long chains require per-stage repair, not end-to-end retry.** End-to-end
   retry costs `n` inferences to fix one stage. The schema gate's bounded repair
   loop exists because of this table.
2. **Validation raises effective `p`.** A stage with a schema gate and one repair
   attempt has effective success `p + (1-p)·r` where `r` is repair success rate.
   With `p = 0.90` and `r = 0.7`, effective `p` rises to `0.97`, taking a
   ten-stage pipeline from 0.349 to 0.737.

The repair loop is not a nicety. It is the only lever that makes multi-stage
topologies viable at all.

### 1.4 Why contract-first, derived rather than asserted

The alternative to contract-first is inferring the shape of model output at the
call site. That fails for a structural reason:

- The producer (the model) has no compile-time knowledge of the consumer's
  expectations.
- The consumer has no runtime guarantee about the producer's output.
- Therefore **the contract must live outside both**, be enforced at the boundary,
  and be the single source of truth for the prompt, the validation, and the
  consumer type.

One declaration (a Zod schema) yields three artifacts: the JSON Schema advertised
to the model, the runtime validator, and the inferred TypeScript consumer type.
Any design with fewer than three derived-from-one artifacts has drift built in.

---

## 2. Invariants

Invariants are properties that must hold in every execution. They are testable,
and a violation is a defect regardless of whether output looked acceptable.

| # | Invariant | Falsification test |
|---|-----------|--------------------|
| **I1** | No value reaches application state without passing a schema gate | Grep for provider result assignment bypassing `SchemaGate`; property test with adversarial output fixtures |
| **I2** | Every terminal outcome is representable in the return type | Exhaustiveness check over the failure union; no `throw` escapes `Orchestrator.execute` |
| **I3** | Every run produces a complete span tree | Assert `trace.spans.length > 0` and root-span closure for all fixtures, including failing ones |
| **I4** | No credential appears in any span, log, or error payload | Regex scan of serialized traces in CI against key patterns |
| **I5** | A judged agent never shares a model instance with its judge | Static assertion at orchestrator construction |
| **I6** | Budget checks precede the expensive operation | Unit test: a run at 99% of token budget issues zero further inferences |
| **I7** | Partial success is never silently narrowed to failure | Parallel strategy fixture with 3 of 5 succeeding must return 3 outputs plus 2 typed failures |

I6 deserves emphasis. Checking a budget *after* inference means every run exceeds
its ceiling by exactly one inference, which is the single most expensive
operation in the system. The check must be a precondition.

---

## 3. Bottleneck Analysis

Optimizing the wrong layer is the default failure of framework design. The
ordering below is derived from magnitude, not intuition.

### 3.1 Latency budget, by order of magnitude

| Layer | Typical magnitude | Share of a 2s run |
|-------|-------------------|-------------------|
| LLM inference (network + generation) | 10² – 10⁴ ms | > 95% |
| Cross-encoder / judge inference | 10¹ – 10² ms | ~2% |
| Schema validation (Zod) | 10⁰ ms | < 0.1% |
| Routing decision (in-memory scoring) | 10⁻¹ ms | negligible |
| Circuit breaker evaluation | 10⁻² ms | negligible |

**Conclusion:** inference dominates by three to five orders of magnitude.
Micro-optimizing the router or the breaker is measurably pointless. The only
latency levers that matter are:

1. **Reduce inference count** — collapse unnecessary stages; parallelize
   independent ones.
2. **Overlap inference with transport** — stream tokens rather than awaiting
   completion.
3. **Avoid inference entirely** — cache, or route to a deterministic path.

This is why the framework invests in wave scheduling and streaming, and
deliberately does *not* invest in a clever scheduler. Wave scheduling is
O(V+E) on a graph of tens of nodes; a work-stealing scheduler would add
complexity to optimize a rounding error.

### 3.2 Cost as the real scaling constraint

Unlike a conventional service, per-request marginal cost here is not
approximately zero.

```
run cost ≈ Σ (input_tokens_i · price_in_i + output_tokens_i · price_out_i)
           i∈agents
```

Two non-obvious consequences:

**Context growth is quadratic in a sequential pipeline.** If each stage appends
its output to the context passed forward, stage `k` pays for the accumulated
output of stages `1..k-1`. Total input tokens grow as O(n²) in chain length, not
O(n).

This is why the state manager is an append-only log with *derived* context rather
than a growing blob: context for stage `k` is computed, and can be pruned or
summarized, instead of being an accreting string that nobody can shrink.

**Judging can cost more than the work being judged.** A judge that reads the full
input and output pays roughly what the generator paid. Universal judging therefore
approximately doubles run cost. Hence judging is applied selectively, at
boundaries that matter, not after every stage.

### 3.3 Failure amplification

Retry converts a latency problem into a cost problem and, at scale, a load
problem. With `maxAttempts = 3`, a provider degradation triples request volume
against an already-struggling dependency.

The circuit breaker exists to break that feedback loop: once failure is
established, requests stop being issued at all rather than being retried. Full
jitter on backoff (`random(0, delay)`) exists so concurrent clients do not
synchronize their retries into a second load spike.

---

## 4. Policy-Gated Visibility

Observability is treated as a *policy-governed data pipeline*, not as logging,
because traces contain exactly the data you are least allowed to store: user
prompts and model outputs.

```
                    capture
  span data ──────────────┐
                          ▼
              ┌───────────────────────┐
              │  Redaction (at        │  Applied here, not at export.
              │  capture time)        │  An unredacted payload must never
              └───────────┬───────────┘  exist in a buffer a crash dump
                          ▼               could expose.
              ┌───────────────────────┐
              │  Classification       │  public | internal | sensitive
              └───────────┬───────────┘
                          ▼
              ┌───────────────────────┐
              │  Policy Gate          │  Per-exporter allow rules
              └───────────┬───────────┘
         ┌────────────────┼────────────────┐
         ▼                ▼                ▼
    OTLP (metrics    LangSmith        JSON file
    + span shape,    (prompt/output   (full detail,
    no payloads)     for debugging)   local only)
```

**Why redaction at capture and not at export.** Export is asynchronous and
buffered. Redacting at export means raw prompts sit in memory between capture and
flush, where a heap dump, a crash report, or an OOM core file exposes them.
Redacting at capture makes the unredacted form non-existent past the boundary.

**Why per-exporter policy.** A local JSON trace for debugging may legitimately
contain more than a third-party SaaS exporter should receive. One global
redaction level forces choosing between useless local traces and over-sharing
externally.

---

## 5. Cursor-Free Replay

Streaming introduces a resumption problem: a connection drops mid-generation and
the partial output is already consumed downstream.

The conventional answer is a cursor: track offset, resume from there. That fails
here for a specific reason: **the model has no seek operation.** You cannot ask
an LLM to resume generating from token 412. Re-invoking produces a different
continuation, because generation is non-deterministic.

So replay is designed around content, not position:

```
Attempt 1:  ──stream──▶ [tokens 0..411] ──✗ connection lost

State: partial output retained, marked incomplete.

Attempt 2:  Re-invoke with the original request PLUS the partial output
            as an explicit prefix constraint:

              "You previously began: <partial>
               Continue from exactly that point. Do not restart."

            ──stream──▶ [continuation] ──✓

Merge: prefix + continuation, then the schema gate validates the whole.
```

**Trade-offs, stated honestly:**

| Property | Cursor-based | Cursor-free (this design) |
|----------|--------------|---------------------------|
| Requires provider support | Yes (none offer it) | No |
| Token cost of resumption | Zero | Re-pays input tokens |
| Output coherence at the seam | Guaranteed | Best-effort, validated by the gate |
| Works across providers | No | Yes, including fallback to a different provider |

The seam risk is real and is why the merged output is re-validated in full rather
than only the continuation. Resumption is attempted only when the partial output
is substantial enough that re-paying input tokens beats regenerating from scratch;
otherwise a clean restart is cheaper and safer.

---

## 6. Reasoning Graphs, Domain-Agnostic

Agentive patterns are graph shapes over the same execution substrate. Choosing
one is a topology decision, not a new framework.

| Pattern | Graph shape | Terminates on | Cost profile | Appropriate when |
|---------|-------------|---------------|--------------|------------------|
| **Single call** | Node | Always | 1 inference | The task fits one prompt. The default; deviate only with justification. |
| **Pipeline** | Path | Fixed length | n inferences | Each stage genuinely needs the previous output |
| **Map-Reduce** | Fan-out, fan-in | All branches settle | n+1, parallel | Independent subproblems over a collection |
| **ReAct** | Cycle with exit | No tool call requested | Unbounded, needs a budget | Tool use where the next action depends on the last observation |
| **Plan-and-Execute** | Plan node, then DAG | Plan exhausted | 1 + \|plan\| | The plan is derivable up front; avoids re-planning every step |
| **Reflexion** | Cycle with critic | Critic accepts, or budget hit | 2n | Output quality is checkable and improvable |
| **Consensus** | Fan-out, vote | Quorum reached | k inferences | Correctness outweighs cost |

### 6.1 ReAct is the only pattern with an unbounded loop, and that is the danger

ReAct's termination condition is the model deciding not to call a tool. That is a
non-guarantee: the model may loop indefinitely.

Budget limits catch it, but expensively: by the time a token budget trips, fifteen
iterations may have been spent doing the same thing. Structural detection catches
it in two or three:

1. **Exact repetition** — identical tool with identical arguments. The least
   ambiguous signal available, because a deterministic tool called identically
   returns identically, so the call cannot produce new information.
2. **Cyclic pattern** — smallest period `p` such that the tail is a `p`-block
   repeated ≥2 times. Smallest period first, because A,B,A,B also trivially
   satisfies period 4 and reporting 2 is the useful description.
3. **No progress** — arguments vary but results stop changing. The agent is
   active but not advancing.

On detection the framework **informs the model** rather than silently halting.
"You have called `search` with the same query three times and received the same
result" is actionable and models frequently recover. Halting converts a
recoverable state into a failed task.

### 6.2 Reflexion and the self-review failure

Reflexion requires a critic. The critic must not be the same agent, because a
model asked to critique its own output tends to defend it. This is not a
prompting problem; it is an objective-function conflict. Invariant **I5** makes
the separation structural rather than advisory.

---

## 7. Multi-Provider Routing: Scoring Model

Routing is a constrained optimization evaluated per request, entirely in memory.

### 7.1 Feasibility before optimality

```
feasible(p) = healthy(p) ∧ supports(p, required_capabilities)
                        ∧ within_rate_limit(p)
                        ∧ context_window(p) ≥ required_tokens
```

Infeasible providers are eliminated before scoring. Scoring an infeasible option
produces a high-scoring provider that then fails the request, which is worse than
not considering it.

### 7.2 Normalized scoring over feasible candidates

```
score(p) = w_l · norm_latency(p) + w_c · norm_cost(p) + w_q · quality(p)

where  norm_latency(p) = 1 − (p95(p) − min_p95) / (max_p95 − min_p95)
       norm_cost(p)    = 1 − (price(p) − min_price) / (max_price − min_price)
       Σ w = 1
```

**Why normalize rather than combine raw values.** Latency is milliseconds
(10²–10⁴), cost is dollars per million tokens (10⁰–10²). Summing them unweighted
makes latency dominate purely through unit scale. Min-max normalization to `[0,1]`
makes the weights mean what they say.

**Degenerate case handled explicitly:** when `max == min` the denominator is zero.
All candidates are equal on that dimension, so the term is assigned 1.0 rather
than producing `NaN` that silently poisons every score.

### 7.3 Health from a rolling window, not a cumulative counter

`healthy(p)` is derived from failures within a rolling window. A monotonic counter
never resets, so a provider that failed five times last week stays permanently
excluded. Rolling-window counting means only recent evidence influences routing.

---

## 8. Evaluation as Design Validation

Evals are not a test suite. They are the mechanism by which architectural claims
become falsifiable.

### 8.1 Why statistical, not example-based

Non-determinism means a single passing example proves nothing. The unit of
evidence is a distribution over a dataset.

- **Bootstrap percentile intervals, not t-tests.** Scores are bounded in `[0,1]`,
  frequently bimodal (a case is either handled or it is not), and skewed. The
  t-test's normality assumption does not hold. Bootstrapping assumes nothing about
  the distribution and degrades gracefully when it is ugly.
- **Paired comparison.** Both configurations run the same dataset, so per-example
  difficulty variance cancels. This is a free increase in sensitivity at equal
  sample size.
- **Minimum detectable effect, computed before spending money.**

```
n ≈ ( (z_{α/2} + z_β)² · σ²_diff ) / d²
```

If the dataset can only resolve an 8% difference, running it to detect 1% is
spending money on a question it cannot answer. The power check runs first in CI
for precisely this reason.

### 8.2 The judge must itself be validated

An uncalibrated LLM judge emits confident numbers of unknown validity. Measuring
agreement against a human-labelled calibration set converts the judge from an
oracle into an instrument with a stated error rate. If agreement is below
threshold, its scores gate nothing. This is enforced in CI, not left to
discipline.

### 8.3 Regression detection distinguishes three cases

| Case | Signal | Why it matters |
|------|--------|----------------|
| Aggregate regression | Mean dropped, interval excludes zero | The obvious case |
| **Per-example regression** | Mean flat or improved, specific cases broke | Averages hide redistribution. Improving ten easy cases while destroying three critical ones reads as progress. |
| Noise | Difference inside the interval | No action; treating it as signal produces thrash |

The middle row is the reason per-example tracking exists. It is invisible to any
metric that only reports a mean.

---

## 9. Canonical Layout and Its Justification

```
/foundations      Non-negotiable rules: governance schemas, ADR and PRD
                  templates, clean-architecture boundaries. Changes here are
                  reviewed as policy, not as code.

/src              Runtime substrate.
  /core           Orchestrator, agent, schema gate, circuit breaker, state.
  /strategies     Topologies: sequential, parallel, DAG, consensus, ReAct.
  /providers      Vendor adapters behind one interface.
  /observability  Tracer, metrics, typed event bus.

/routers          Provider selection: feasibility filtering, normalized
                  scoring, fallback chains. Separated from /providers because
                  choosing is a different concern from calling.

/tools            Tool implementations and MCP server registration. Decoupled
                  so a tool can move to a separate process without touching
                  the orchestrator.

/evals            Golden datasets, scorers, judge calibration, trajectory
                  tests, regression CLI. A peer of /src, not a subdirectory of
                  tests, because evals gate releases.

/observability    Cost attribution, latency analysis, trace export policy.
```

**Why `/routers` is not inside `/providers`.** A provider knows how to call a
vendor. A router knows which vendor to call. Merging them means every new routing
strategy touches every provider adapter.

**Why `/evals` is top-level.** Placing it under `tests/` implies it is optional
and fast. It is neither: it costs money, takes minutes, and gates merges.

**Why `/foundations` exists at all.** Architectural rules that live only in a
reviewer's head are not enforced. Making them files makes them reviewable,
versioned, and citable in a PR comment.

---

## 10. Design Validation: How This Is Proven Wrong

A design that cannot be falsified is an opinion. Each claim below has a
corresponding failure condition.

| Claim | Falsified if |
|-------|--------------|
| Schema gating raises effective reliability | Measured pipeline success rate does not exceed the ungated baseline beyond the confidence interval |
| Repair beats end-to-end retry | Repair-loop cost per successful run is not lower than retry-loop cost |
| Structural loop detection beats budget limits | Detection does not fire meaningfully earlier than budget exhaustion on ReAct fixtures |
| Separate judges beat self-review | Judge-human agreement is not higher for separated judges than for self-review |
| Normalized routing beats round-robin | Cost per successful run, at equal quality, is not lower |
| Rolling-window health beats cumulative | Time-to-recovery after a resolved incident is not shorter |

Each row is a planned experiment in `/evals`, not a rhetorical device. Until they
are run, these are hypotheses, and the documentation labels them as such.

---

## 11. Explicitly Rejected Designs

Recorded because rejected options are the most useful part of a design record.

**Prompt-chaining DSL.** A declarative YAML pipeline language was considered.
Rejected: every non-trivial pipeline needs conditionals, and a config format that
grows conditionals is a programming language with worse tooling. TypeScript is
already available and has a type checker.

**Universal judging.** Judging every stage roughly doubles cost, since a judge
reads what the generator produced. Rejected as a default; judging is selective and
placed at boundaries that matter.

**Automatic agent decomposition.** Having a meta-agent decide how many
sub-agents to spawn was considered. Rejected: it makes cost non-deterministic and
unbudgetable before execution, and the decomposition quality is unmeasurable.

**Shared mutable context object.** Rejected in favour of an append-only step log.
A later agent overwriting a field makes it impossible to reconstruct what an
earlier agent actually received, which destroys replay and post-hoc debugging.

**Inferring tool-call dependencies from argument names.** Rejected. `userId` in
two calls might be the same user or two different ones. Guessing wrong silently
reorders execution, and wrong ordering produces plausible incorrect results,
which is the worst class of defect. Dependencies must be declared or explicitly
referenced.

**In-process tool sandboxing marketed as isolation.** Rejected as dishonest. A
tool executes real code with the privileges of its process. Argument validation is
a policy gate; calling it a security boundary would give operators false
confidence. Real isolation requires a separate process, which is on the roadmap
and not claimed until it exists.
