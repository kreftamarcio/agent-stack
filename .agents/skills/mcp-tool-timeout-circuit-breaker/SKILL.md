---
name: mcp-tool-timeout-circuit-breaker
description: Circuit breaker state machines isolating hanging or degraded Model Context Protocol tool endpoints.
---

# MCP Tool Timeout Circuit Breaker

## Objective
Protect autonomous agent execution loops from blocking indefinitely when an external MCP tool server fails to respond.

## State Machine
- **CLOSED**: Requests flow normally. Consecutive timeouts increment failure counter.
- **OPEN**: If 3 consecutive timeouts occur, trip circuit breaker. Fail-fast with cached or error response.
- **HALF-OPEN**: After probe interval (e.g. 60s), allow a single canary execution to test recovery.
