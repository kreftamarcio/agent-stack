# Loop Architecture: A Manifesto

> The discipline of building AI systems that self-correct, converge, and improve without human intervention.

## What is Loop Architecture?

Loop Architecture is the practice of designing AI systems where **every output passes through an evaluation gate before reaching users**, and failures trigger adaptive retry strategies rather than hard crashes.

It's the difference between:
- **Pipeline thinking**: input → model → output (pray it works)
- **Loop thinking**: input → model → evaluate → not good enough? → adapt strategy → retry → converge

## The Five Principles

### 1. Every Output Has an Exit Condition

A loop without a termination condition is a `while(true)`. Architecture means defining:
- What "good enough" looks like (schema validation, assertion pass, confidence threshold)
- Maximum iterations (circuit breaker, not infinite retry)
- Escalation path (when the loop can't converge, route to human/fallback)

```typescript
// Not loop architecture:
const result = await model.generate(prompt); // hope for the best

// Loop architecture:
let result;
for (let i = 0; i < MAX_RETRIES; i++) {
  result = await model.generate(prompt);
  if (outputSchema.safeParse(result).success) break; // exit condition
  prompt = adaptPrompt(prompt, result, i); // adapt strategy
}
```

### 2. Failures Are Expected States

Traditional systems treat failures as bugs. Loop-architected systems treat them as **expected states with defined handlers**.

| Event | Traditional | Loop Architecture |
|-------|------------|------------------|
| LLM timeout | Crash/500 error | Circuit breaker trips, route to fallback provider |
| Invalid output | Return garbage to user | Retry with stricter constraints |
| Low confidence | Ignore, serve anyway | Self-consistency vote (n=3), require agreement |
| Provider down | System offline | Automatic provider rotation |

### 3. Convergence Over Single-Shot Accuracy

A system that retries intelligently beats a system that's 5% more accurate on the first try.

**Why?**
- First-try accuracy: 90% → 10% of users get bad results
- Loop with retry: 90% * 90% = 99% after 2 attempts
- Loop with adaptation: 90% + (10% * 70% with adapted prompt) = 97% after 2 attempts
- Loop with fallback: 97% + fallback for remaining 3% = 99.5%+

The math is clear: multiple attempts with adaptation > single perfect attempt.

### 4. Observability Is Not Optional

You can't improve what you can't measure. Every loop must emit:
- Iteration count (how many retries were needed?)
- Exit reason (converged? max iterations? circuit break?)
- Token consumption per iteration
- Latency breakdown (which iteration was slowest?)
- Failure classification (why did each failed iteration fail?)

### 5. The Loop Must Be Testable in Isolation

Each component of the loop must be independently testable:
- The generator (does it produce reasonable first attempts?)
- The evaluator (does it correctly identify good vs bad outputs?)
- The adapter (does it produce meaningfully different retry prompts?)
- The convergence criteria (are thresholds calibrated correctly?)

## Loop Patterns in This Library

### Pattern: Sequential with Validation Gate

```
Agent A → validate output → pass? → Agent B
              │
              fail → retry Agent A with adapted prompt (max 3x)
                         │
                         still fail → circuit breaker → fallback
```

Implemented in: `src/core/orchestrator.ts` (sequential strategy with schema validation)

### Pattern: Consensus Loop

```
Query → [Model A, Model B, Model C] (parallel)
              │
              vote → agreement? → output
              │
              no agreement → add context → retry (max 2x)
                                 │
                                 still no agreement → escalate
```

Implemented in: `src/strategies/consensus.ts`

### Pattern: Self-Correcting Agent

```
Generate → Self-Critique → violations? → no → output
                              │
                              yes → Revise → Self-Critique (loop)
                                         │
                                         max revisions → output with warning
```

Implemented in: prompt-forge `src/techniques/constitutional.ts`

### Pattern: Convergence with Backoff

```
Attempt 1 (default strategy)
    │ fail
Attempt 2 (stricter constraints, temperature=0)
    │ fail  
Attempt 3 (different model, explicit examples)
    │ fail
Circuit break → fallback provider → if still fail → human escalation
```

Implemented in: `src/core/orchestrator.ts` + `src/core/circuit-breaker.ts`

## Why This Matters for Production

Most AI demos are single-shot. Most production systems need loops.

| Metric | Single-Shot | Loop-Architected |
|--------|------------|------------------|
| Reliability (SLA) | ~90% | 99.5%+ |
| User trust | Erodes with each failure | Self-heals before user notices |
| Debugging | "It hallucinated" (shrug) | Full trace of attempts + adaptations |
| Cost | Fixed per request | Variable but bounded (circuit breaker) |
| Improvement over time | Manual prompt tweaking | Automated eval + optimization loops |

## Further Reading

- [Reflexion](https://arxiv.org/abs/2303.11366) - Shinn et al., 2023 (self-reflection loops)
- [Self-Consistency](https://arxiv.org/abs/2203.11171) - Wang et al., 2022 (voting loops)
- [Constitutional AI](https://arxiv.org/abs/2212.08073) - Bai et al., 2022 (critique loops)
- [DSPy](https://arxiv.org/abs/2310.03714) - Zheng et al., 2023 (optimization loops)
- [LATS](https://arxiv.org/abs/2310.04406) - Zhou et al., 2023 (search loops)
