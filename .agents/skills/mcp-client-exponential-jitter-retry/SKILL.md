---
name: mcp-client-exponential-jitter-retry
description: Decorrelated full-jitter exponential backoff algorithm for resilient Model Context Protocol tool calling.
---

# MCP Client Exponential Jitter Retry

## Objective
Prevent thundering herd lockups when third-party tool servers experience temporary 429/503 throttle spikes during agent swarm runs.

## Formula
$$t_{\text{sleep}} = \text{Uniform}(0, \min(t_{\max}, t_{\text{base}} \times 2^{\text{attempt}}))$$
Retries are capped at 4 attempts before tripping circuit breakers.
