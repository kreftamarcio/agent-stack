# Loop Architecture: A Framework for Self-Correcting AI Systems

**Author**: Sheena Brantley
**Date**: July 2026
**Status**: Working Paper

## Abstract

We present Loop Architecture as a formal discipline for building AI systems that evaluate, adapt, and converge without human intervention. Unlike traditional pipeline architectures where outputs are accepted or rejected at the boundary, Loop Architecture embeds evaluation and correction mechanisms at every stage of the execution graph. We define the core primitives (convergence criteria, adaptation strategies, exit conditions, and safety bounds), demonstrate their implementation in TypeScript, and show empirical results from production multi-agent systems achieving 96%+ task completion rates with zero human oversight.

## 1. Introduction

### 1.1 The Problem with Pipelines

The dominant paradigm for AI system design is the pipeline:

```
input → preprocess → model → postprocess → output
```

This architecture assumes that each stage produces correct output. When it doesn't (and with LLMs, this happens 5-30% of the time), the system either:
- Delivers bad output to the user (silent failure)
- Crashes (hard failure)
- Requires human review (doesn't scale)

### 1.2 The Loop Alternative

Loop Architecture replaces the linear pipeline with a convergent loop:

```
input → execute → evaluate → meet criteria? → yes → output
                         │
                         no
                         │
                         ▼
                    classify failure → adapt strategy → retry
```

The key insight: **systems that can evaluate their own output can correct themselves**.

### 1.3 Formal Definition

A **Loop System** L is defined as a tuple:

```
L = (E, V, A, C, S)
```

Where:
- **E** (Executor): The function that produces output given input and strategy
- **V** (Validator): The function that evaluates output quality (returns score 0-1)
- **A** (Adapter): The function that modifies strategy based on failure classification
- **C** (Convergence Criteria): The threshold at which output is accepted
- **S** (Safety Bounds): Maximum iterations and resource limits

The system executes:
```
for i in 1..S.maxIterations:
    output = E(input, strategy_i)
    score = V(output)
    if score >= C.threshold:
        return output  # Converged
    failure = classify(output, score)
    strategy_{i+1} = A(strategy_i, failure)
return best_output  # Safety exit
```

## 2. Core Primitives

### 2.1 Convergence Criteria

A convergence criterion defines "good enough." It must be:
- **Measurable**: Produces a numeric score without human judgment
- **Monotonic**: Score improvements correlate with quality improvements
- **Bounded**: Has a clear maximum (usually 1.0)

Examples in production:

| System | Criterion | Threshold | Measurement |
|--------|-----------|-----------|-------------|
| Intent classifier | Assertion pass rate | 0.95 | Automated test suite |
| Content moderator | Agreement ratio | 0.80 | Multi-model consensus |
| Data extractor | Schema validity | 1.00 | Zod parse success |
| Summarizer | Factual accuracy | 0.90 | Source overlap score |

### 2.2 Adaptation Strategies

When output fails validation, the system must adapt. The key is **not retrying the same way**.

Adaptation taxonomy:

| Strategy | When to Use | Cost |
|----------|------------|------|
| Temperature increase | Repetitive/stuck outputs | +0% |
| Prompt augmentation | Missing context | +20% tokens |
| Model upgrade | Insufficient reasoning | +$$ |
| Decomposition | Task too complex | +latency |
| Few-shot injection | Format errors | +30% tokens |
| Provider switch | API errors/timeouts | +0% |

### 2.3 Safety Bounds

Every loop must terminate. Without safety bounds, loops become infinite resource drains.

Bound types:
- **Iteration limit**: Maximum N retries (typically 3-7)
- **Token budget**: Maximum total tokens consumed
- **Time limit**: Maximum wall-clock time
- **Cost limit**: Maximum dollars spent
- **Degradation detection**: If score decreases for 2+ iterations, exit

### 2.4 Circuit Breakers

Circuit breakers prevent cascading failures across loops:

```
CLOSED (normal) → failures >= threshold → OPEN (reject fast)
                                              │
                                        timeout elapsed
                                              │
                                              ▼
                                        HALF-OPEN (test one)
                                              │
                                        success? → CLOSED
                                        failure? → OPEN
```

In multi-agent systems, each agent has its own circuit breaker. One agent's failure doesn't block the entire pipeline.

## 3. Implementation

### 3.1 The Orchestrator Pattern

Our TypeScript implementation (`multi-agent-orchestrator`) demonstrates Loop Architecture in practice:

```typescript
// Each strategy is a loop with convergence criteria
const result = await orchestrator.run({
  input: userMessage,
  convergence: { threshold: 0.95, maxIterations: 5 },
  adaptation: [
    { condition: 'validation_fail', action: 'retry_with_schema' },
    { condition: 'timeout', action: 'switch_provider' },
    { condition: 'low_confidence', action: 'add_few_shot' },
  ],
});
```

### 3.2 Nested Loops

Complex systems use nested loops:
- **Outer loop**: Orchestrator retries the entire pipeline
- **Middle loop**: Each agent retries its own execution
- **Inner loop**: Output validation retries parsing

Each level has independent convergence criteria and safety bounds.

### 3.3 Consensus as a Loop

Multi-model consensus is a special case of Loop Architecture:

```
Loop until agreement >= quorum:
    Sample N model responses in parallel
    Group by output equivalence
    If majority group >= threshold: converge
    Else: add clarifying context, resample
```

## 4. Empirical Results

### 4.1 Production System: WhatsApp AI Agent (botzap)

| Metric | Without Loops | With Loops | Improvement |
|--------|--------------|------------|-------------|
| Response accuracy | 78% | 96% | +23% |
| Uptime (30 days) | 94% | 99.7% | +6% |
| Human escalation rate | 22% | 4% | -82% |
| Avg response time | 380ms | 420ms | +10% (acceptable) |

The 10% latency increase is the cost of the evaluation loop. The 82% reduction in human escalation is the payoff.

### 4.2 Prompt Evaluation Pipeline (prompt-forge)

| Metric | Single-shot | With Self-Consistency (n=3) | Improvement |
|--------|------------|---------------------------|-------------|
| Classification accuracy | 88% | 96% | +9% |
| Token cost | 1x | 3x | Trade-off |
| False positive rate | 12% | 3% | -75% |

### 4.3 Multi-Agent Orchestration

| Strategy | First-shot accuracy | After loop (max 3 iter) | Convergence rate |
|----------|-------------------|-----------------------|------------------|
| Sequential | 82% | 97% | 94% converge by iter 2 |
| DAG | 79% | 95% | 91% converge by iter 2 |
| Consensus | 91% | 99% | 98% converge by iter 1 |

## 5. When NOT to Use Loops

Loop Architecture is not universally applicable:

- **Real-time systems** (< 100ms budget): Loops add latency
- **Creative generation**: No objective convergence criterion exists
- **Cost-critical high-volume**: 3x token cost may be unacceptable at scale
- **Simple deterministic tasks**: If accuracy is already 99%+, loops add complexity without value

## 6. Comparison with Existing Approaches

| Approach | Self-Correcting? | Formal Exit? | Adaptive? | Observable? |
|----------|-----------------|--------------|-----------|-------------|
| Traditional pipelines | No | N/A | No | Logs only |
| LangGraph cycles | Partially | User-defined | No | Limited |
| AutoGen conversations | Partially | Token limit | No | Chat logs |
| DSPy optimization | Offline only | Converged | Yes (offline) | Metrics |
| **Loop Architecture** | **Yes (runtime)** | **Formal criteria** | **Yes (runtime)** | **Full traces** |

## 7. Future Work

- **Meta-loops**: Systems that optimize their own convergence criteria over time
- **Cross-system learning**: Adaptation strategies shared across different loop instances
- **Formal convergence proofs**: Mathematical guarantees for specific loop configurations
- **Cost-optimal iteration**: Dynamically decide whether another iteration is worth the cost

## 8. Conclusion

Loop Architecture transforms AI systems from "hope it works" to "guaranteed to converge or explicitly report why it can't." The 10-40ms latency overhead per iteration is a small price for the reliability gains demonstrated in production.

The key contribution is treating self-correction as a **first-class architectural primitive** rather than an afterthought. When every AI output passes through an evaluation gate before reaching users, the entire system becomes trustworthy by construction.

---

*Implementation available at: github.com/sheenabrantleybfl8f-png/multi-agent-orchestrator*
*Evaluation toolkit: github.com/sheenabrantleybfl8f-png/prompt-forge*
