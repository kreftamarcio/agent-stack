---
name: mcp-client-adaptive-retry-circuit
description: Full-jitter exponential retry combined with circuit breaking for resilient MCP tool consumption.
---

# MCP Client Adaptive Retry Circuit

## Objective
Prevents thundering herd problems when downstream MCP tool servers restart or throttle by combining full-jitter backoff with circuit breaking.

## Backoff Equation
$$t_{\text{sleep}} = \text{Uniform}(0, \min(M, B \cdot 2^i))$$
where $B = 0.5\text{s}$, $M = 8.0\text{s}$, and $i$ is the retry attempt.
