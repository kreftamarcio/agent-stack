---
name: mcp-tool-timeout-cascading-breaker
description: Circuit breaker isolating downstream tools when an upstream MCP dependency times out.
---

# MCP Tool Timeout Cascading Breaker

## Objective
Prevents cascading timeouts and resource starvation across multi-tool agent execution chains by tripping circuits upon consecutive tool invocation timeouts.

## Circuit States
- `CLOSED`: Normal operation, calls pass through.
- `OPEN`: Tripped after 3 consecutive timeouts; immediately fails with fallback.
- `HALF-OPEN`: Probes service health with single test invocation after 60s cooldown.
