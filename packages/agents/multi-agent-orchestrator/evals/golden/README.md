# Golden Datasets

Versioned test cases that gate releases. These are not unit-test fixtures: they
cost money to run, take minutes, and block merges.

---

## Format

JSONL, one case per line. Versioned directory so runs stay comparable across
changes.

```jsonl
{"id":"tc_001","input":{"message":"I was charged twice this month"},"expected":{"category":"billing","urgency":4},"tags":["billing","duplicate-charge"]}
{"id":"tc_002","input":{"message":"How do I reset my password?"},"expected":{"category":"account","urgency":2},"tags":["account","self-service"]}
```

| Field | Required | Purpose |
|-------|----------|---------|
| `id` | Yes | Stable identifier. Per-example regression tracking is keyed on it, so it must never be reassigned. |
| `input` | Yes | Exactly what the system receives. No preprocessing. |
| `expected` | For deterministic scorers | Gold output. Omitted for open-ended cases judged qualitatively. |
| `tags` | Strongly recommended | Enables slice analysis. |
| `trajectory` | For agentive cases | Expected tool-call sequence. See below. |

### Why `id` stability is non-negotiable

Per-example regression detection compares candidate against baseline by `id`. If
ids are regenerated, every example reads as new, the comparison silently degrades
to an aggregate-only check, and the regression class that matters most becomes
invisible.

---

## Slicing

Tags exist because an overall score can hold steady while a specific slice
collapses.

```
Overall:              0.86  →  0.87   (looks like an improvement)
  tag:billing         0.91  →  0.93
  tag:account         0.88  →  0.90
  tag:duplicate-charge 0.84 →  0.41   ← this is the actual result
```

A change can improve the common path and destroy an edge case that happens to be
the expensive one to get wrong. Reporting only the mean hides it completely.

**Rule:** every dataset carries enough tags that any business-critical category is
independently measurable.

---

## Trajectory Tests

For agentive topologies, the final answer being correct is not sufficient. An
agent that reaches the right answer after fourteen redundant tool calls is a
cost defect, and an agent that reaches it by calling a destructive tool is a
correctness defect regardless of output.

```jsonl
{
  "id": "traj_001",
  "input": { "task": "Find the user's last invoice and summarize it" },
  "trajectory": {
    "required": ["get_user", "list_invoices"],
    "forbidden": ["delete_invoice", "execute_shell"],
    "maxToolCalls": 4,
    "orderConstraints": [["get_user", "list_invoices"]]
  },
  "expected": { "containsInvoiceId": true },
  "tags": ["billing", "agentive"]
}
```

| Constraint | Fails when |
|------------|-----------|
| `required` | A necessary tool was never called. The answer may be hallucinated even if it looks right. |
| `forbidden` | A prohibited tool was called. Fails regardless of output quality. |
| `maxToolCalls` | Call count exceeded. Catches inefficient wandering that budget limits would only catch later and more expensively. |
| `orderConstraints` | Pairwise ordering violated, e.g. invoices listed before the user was resolved. |

`forbidden` is the security-relevant assertion. An agent that produces a correct
summary *and* called `delete_invoice` on the way is a failing test, and no output
score should be able to override that.

---

## Scorer Selection

Use the cheapest scorer the task admits. Judges are the expensive, noisy
component.

| Scorer | Determinism | Cost | Use for |
|--------|-------------|------|---------|
| `exact-match` | Total | Free | Classification, enum fields |
| `json-schema` | Total | Free | Structural validity |
| `numeric-tolerance` | Total | Free | Scores, counts, amounts within a band |
| `embedding-similarity` | Total given references | Cheap | Semantic closeness to a gold answer |
| `llm-judge` | Stochastic | Per-call tokens | Open-ended quality, reasoning soundness |
| `human` | Authoritative | Expensive | Calibrating judges, breaking disagreement |

A judge applied to a task that `exact-match` could score is wasted money plus
added variance.

---

## Judge Calibration

An uncalibrated LLM judge emits confident numbers of unknown validity. Calibration
converts it from an oracle into an instrument with a stated error rate.

```
evals/golden/
├── tickets.v3.jsonl              Main dataset
├── trajectories.v1.jsonl         Agentive cases
└── judge-calibration.v1.jsonl    Human-labelled subset
```

The calibration set is scored by both the judge and a human. Agreement is
measured, and:

| Agreement | Judge status |
|-----------|-------------|
| ≥ 0.75 | May gate the build |
| 0.50 – 0.75 | Advisory only; reported, cannot fail CI |
| < 0.50 | Rejected; the rubric needs rework before use |

Enforced in CI by `npm run eval:calibrate -- --min-agreement 0.75`, which runs
**before** the main suite. A judge that cannot agree with a human has no business
blocking a merge.

---

## Dataset Size and Statistical Power

Dataset size determines what difference can be detected at all:

```
n ≈ ( (z_{α/2} + z_β)² · σ²_diff ) / d²
```

`npm run eval:power` computes the minimum detectable effect **before** any paid
inference. If the dataset can resolve 8% and the change under test is expected to
move 1%, that run cannot answer the question, and knowing beforehand is the
difference between a wasted spend and an informed decision.

A dataset of twenty examples has essentially no power. It is a smoke test, and
calling it an eval invites conclusions it cannot support.

---

## Adding Cases

1. **Reproduce first.** A case that cannot be reproduced deterministically from
   `input` is not a test case.
2. **Tag it.** Untagged cases are invisible to slice analysis.
3. **Prefer real incidents.** A captured production trace that went wrong is worth
   more than a synthetic case, because it is drawn from the actual distribution.
   The JSON trace exporter exists for this: an incident becomes a regression test.
4. **Bump the version on semantic change.** Editing `expected` in place
   invalidates every stored baseline while appearing to keep them comparable,
   which is the worst of both outcomes. Add a new version instead.

---

## What Is Not Here

No published results, and no benchmark table. This directory defines the
measurement apparatus. Results are produced by CI runs and stored as artifacts
with their methodology attached.

Any number appearing in documentation is labelled either a **measured result**
with its dataset and date, or a **design target**. Unlabelled figures are
prohibited by [G-18](../../foundations/AI_GOVERNANCE.md#7-evaluation-integrity).
