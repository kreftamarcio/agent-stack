---
name: context-caching-optimizer
description: Strategic engineering pattern for Google Gemini and modern LLMs to maximize KV-cache reuse, achieve >80% cost reduction, and minimize latency across iterative agentic runs.
---

# Context Caching Optimizer

## Objective
Optimize prompt prefix layout and tool call ordering so that Gemini 1.5/2.0 context caching is preserved with high hit rates (>85% cache hit), avoiding unnecessary token billing and KV-cache evictions.

## Core Rules

1. **Static-First Ordering**:
   Always place immutable tokens at the absolute start of the context:
   - System Prompt & Agent Identity
   - Tool Definitions & JSON Schemas
   - Stable Reference Documentation / Style Guides
   - Dynamic user messages and scratchpad state MUST come at the end.

2. **Deterministic Delimiters**:
   Avoid generating random timestamps, ephemeral UUIDs, or run-specific nonces inside the prefix block. Even a 1-character difference in the first 32k tokens invalidates the cache anchor.

3. **Threshold Awareness**:
   - Google Gemini Context Caching requires a minimum token threshold (typically 32,768 tokens) to qualify for explicit TTL caching.
   - For prompts below the threshold, rely on automatic prefix caching by maintaining structural prefix invariance.

## Workflow

```mermaid
flowchart TD
    A[Raw Agent Prompt] --> B[Sort Tokens: Static to Dynamic]
    B --> C[Strip Ephemeral Nonces & Timestamps]
    C --> D{Tokens >= 32,768?}
    D -->|Yes| E[Create Explicit Gemini CachedContent with TTL]
    D -->|No| F[Leverage Implicit KV Prefix Cache]
    E --> G[Dispatch Query with Cache Handle]
    F --> G
```

## Verification Checklist
- [ ] System prompt placed before all dynamic variables.
- [ ] No variable timestamps in the preamble.
- [ ] Tool schema list is sorted alphabetically to ensure stable serialization.

