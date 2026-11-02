---
name: tool-use-error-recovery
description: Autonomous self-healing patterns for malformed tool parameters, schema violations, and timeout exceptions.
---

# Tool Use Error Recovery

## Objective
Prevent fatal agent crashes when external tools or APIs return non-standard responses, 4xx/5xx HTTP codes, or truncated arguments.

## Recovery Loop
```mermaid
flowchart TD
    A[Tool Call Failed] --> B[Parse Error Signature]
    B --> C{Is Parameter Type Mismatch?}
    C -->|Yes| D[Cast & Coerce Types via Schema Contract]
    C -->|No| E{Is Transient Timeout?}
    E -->|Yes| F[Exponential Backoff Retry]
    E -->|No| G[Degrade Gracefully with Warning Payload]
    D --> H[Re-dispatch Tool Call]
    F --> H
```
