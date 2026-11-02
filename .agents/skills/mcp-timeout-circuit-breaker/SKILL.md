---
name: mcp-timeout-circuit-breaker
description: Circuit breaker pattern implementation for Model Context Protocol client connections.
---

# MCP Timeout Circuit Breaker

## Objective
Prevent agent hangs caused by unresponsive or failing MCP servers by tripping a circuit breaker on consecutive timeouts.

## States
1. **Closed (Normal)**: Requests pass through directly.
2. **Open (Tripped)**: Requests fail immediately with diagnostic error without calling downstream server (timeout threshold: 3 failures).
3. **Half-Open (Testing)**: Sends trial probe request after cooldown window (default: 30s).
