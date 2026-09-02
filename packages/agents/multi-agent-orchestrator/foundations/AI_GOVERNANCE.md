# AI Governance

Non-negotiable rules for this repository. Everything here is enforceable: each
rule states how it is checked and what happens when it is violated.

Rules that live only in a reviewer's memory are not rules. This file exists so
they can be cited in a pull request comment.

---

## 1. Model Isolation

**G-01. Application logic must not import a provider SDK.**

The application layer depends on `Orchestrator`, `AgentSpec`, and `Strategy`. It
never imports `openai`, `@anthropic-ai/sdk`, or any vendor client.

- *Enforcement:* lint rule on import paths outside `src/providers/`.
- *Violation:* PR blocked. There is no exception, because one exception makes the
  provider abstraction decorative.

**G-02. Model identifiers must not be hard-coded outside configuration.**

A string like `'gpt-4o'` appearing in a strategy or in business logic means the
topology is coupled to a specific model, and model behaviour changes between
versions.

- *Enforcement:* grep for known model-id patterns in `src/strategies/` and
  application code.
- *Violation:* PR blocked.

---

## 2. Output Validation

**G-03. No model output becomes application state without passing a schema gate.**

This is invariant I1 in [SYSTEM_DESIGN.md](../SYSTEM_DESIGN.md#2-invariants).
The producer has no compile-time knowledge of the consumer's expectations and the
consumer has no runtime guarantee about the producer. The contract must therefore
be enforced at the boundary between them.

- *Enforcement:* property tests feed adversarial output fixtures (truncated JSON,
  wrong types, injected extra keys, prose-wrapped payloads) through every agent
  path.
- *Violation:* PR blocked.

**G-04. Failure must be representable in the return type.**

No `throw` escapes `Orchestrator.execute`. Every terminal outcome is a member of
the failure union.

- *Enforcement:* exhaustiveness check over the union; test asserting no rejection
  propagates from a provider stub configured to fail.
- *Violation:* PR blocked.

**G-05. A degraded result is never presented as a good one.**

When validation, grounding, or judging fails, the caller receives a typed failure.
Returning a partial or unvalidated answer with no signal is prohibited, because it
moves the failure from a place that can handle it to a place that cannot.

---

## 3. Self-Review Prohibition

**G-06. An agent must not judge its own output.**

A model asked to critique its own work tends to defend it. This is an
objective-function conflict, not a prompting deficiency: the generator optimizes
for having produced good output, and that bias does not disappear when you ask it
to be critical.

Judges run as a separate agent with a separate prompt. Where cost permits, they
use a different model.

- *Enforcement:* assertion at orchestrator construction. A judge sharing an agent
  identity with its subject fails fast at startup rather than silently producing
  inflated scores in production.
- *Violation:* runtime error at construction.

---

## 4. Credentials and Secrets

**G-07. Credentials are read from the environment, per request.**

No key is cached in module scope, written to a file, committed, or embedded in a
default value. Per-request reads mean rotation requires no redeploy.

**G-08. No credential appears in any span, log line, or error payload.**

This is invariant I4. Redaction is applied **at capture**, not at export.

Export is asynchronous and buffered. Redacting at export leaves raw values in
memory between capture and flush, where a heap dump, crash report, or OOM core
file exposes them. Redacting at capture makes the unredacted form non-existent
past the boundary.

- *Enforcement:* CI scans serialized traces from the eval run against credential
  patterns.
- *Violation:* PR blocked.

**G-09. An AI agent must never rotate, create, or modify a credential.**

Agents may *use* credentials supplied by the environment. They may not manage
them. Credential lifecycle is a human-authorized operation.

---

## 5. Tool Permissions

**G-10. Tool access is deny-by-default.**

A newly discovered MCP tool is not callable until explicitly allow-listed. The
inverse default means adding a server silently expands the agent's authority.

**G-11. Tool arguments are validated against the advertised schema before dispatch.**

The model produced them. They are untrusted input, and they receive the same
treatment as any other untrusted input crossing a boundary.

**G-12. Path arguments are canonicalized and symlink-resolved before matching.**

Prefix matching on raw input is defeated by `../` and by a symlink inside an
allowed directory pointing outside it. Resolving to an absolute real path turns a
string comparison into an actual containment check.

**G-13. The permission gate is a policy boundary, not a security boundary.**

Stated as a governance rule because the distinction must never be blurred in
documentation or in a sales conversation. A tool or MCP server executes real code
with the privileges of its process. Argument validation stops accidents and
prompt-injected misuse of legitimate tools. It does not contain a malicious tool.

Describing it as isolation would give operators false confidence, which is worse
than having no gate at all, because false confidence removes the incentive to add
real isolation.

---

## 6. Resource Governance

**G-14. Every autonomous loop has four independent budgets.**

Iterations, tokens, cost, and wall-clock. They fail independently: an agent can
exhaust a cost ceiling in three iterations with a large model, or run forty cheap
iterations without approaching it. A single budget forces a bad proxy for whichever
constraint actually binds.

**G-15. Budget checks precede the expensive operation.**

This is invariant I6. Checking after inference means every run exceeds its ceiling
by exactly one inference, and inference is the most expensive step in the system.

- *Enforcement:* test asserting a run at 99% of token budget issues zero further
  inferences.

**G-16. An unbounded loop is prohibited.**

ReAct terminates when the model declines to call a tool, which is not a
guarantee. Structural loop detection (exact repetition, cyclic pattern, no
progress) is mandatory for any cyclic topology.

---

## 7. Evaluation Integrity

**G-17. A judge must be calibrated before its scores gate anything.**

An uncalibrated LLM judge emits confident numbers of unknown validity. Agreement
against a human-labelled calibration set converts it from an oracle into an
instrument with a stated error rate.

Minimum agreement threshold: **0.75**. Below it, the judge's scores are advisory
and may not fail a build.

- *Enforcement:* `npm run eval:calibrate -- --min-agreement 0.75` runs before the
  eval suite in CI.

**G-18. No performance number is published without a reproducible measurement.**

Every figure in documentation is labelled either a **measured result** with its
methodology and dataset, or a **design target**. Unlabelled numbers are
prohibited.

This rule exists because a plausible-looking benchmark table is the single easiest
way to destroy technical credibility, and the cost of being caught vastly exceeds
the benefit of looking fast.

**G-19. Statistical claims require an interval.**

"Model A is better" is not a result. An effect size with a confidence interval,
and a statement of whether the interval crosses zero, is a result.

Bootstrap percentile intervals are used rather than t-tests: agent scores are
bounded, frequently bimodal, and skewed, so the normality assumption does not
hold.

**G-20. Per-example regressions fail the build even when the mean improves.**

Averages hide redistribution. A change that improves ten easy examples and
destroys three critical ones reads as progress in aggregate. This is the failure
mode that per-example tracking exists to catch.

---

## 8. Documentation Honesty

**G-21. Known limitations are documented before they are discovered by an operator.**

Every README carries a Known Limitations section. A limitation found at 3 AM by
someone on call is worse than one written down.

**G-22. Rejected designs are recorded with their reasons.**

An ADR records the option chosen *and* what was rejected. Rejected options are
the most useful part of a design record, because they prevent relitigating settled
questions.

**G-23. Consensus is never described as correctness.**

Consensus measures agreement. Instances of the same model sharing the same bias
agree confidently and are wrong together. Any documentation implying that a
majority vote establishes truth must be corrected.

---

## 9. Review Gates

| Change type | Required |
|-------------|----------|
| New provider adapter | Implements `Provider` only; no core edits; credential handling reviewed against G-07/G-08 |
| New topology | Implements `Strategy`; termination condition documented; budget interaction stated |
| New cyclic topology | Loop detection mandatory (G-16); unbounded-loop justification rejected by default |
| New tool | MCP server; allow-list entry is a separate reviewed change (G-10) |
| New judge | Calibration result attached to the PR (G-17) |
| Prompt change | Eval run attached; regression gate green (G-20) |
| Any published number | Labelled measured or target (G-18) |
| Core orchestrator edit | Justification for why an extension point was insufficient |

The last row is a design smell detector. If a change requires editing the
orchestrator core, the abstraction is probably missing a seam, and adding the seam
is usually the correct change.

---

## 10. Enforcement Summary

| Mechanism | Rules covered |
|-----------|---------------|
| Lint / import rules | G-01, G-02 |
| Type system (exhaustive unions) | G-04 |
| Construction-time assertion | G-06 |
| Property tests with adversarial fixtures | G-03, G-05 |
| CI trace scanning | G-08 |
| CI calibration gate | G-17 |
| CI regression gate | G-19, G-20 |
| Human review | G-09, G-13, G-18, G-21, G-22, G-23 |

Rules resting on human review are the weakest link. They are listed explicitly
rather than hidden, so that automating them is a visible piece of remaining work
rather than a forgotten intention.
