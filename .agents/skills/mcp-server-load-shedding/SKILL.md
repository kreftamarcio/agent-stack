---
name: mcp-server-load-shedding
description: Priority-aware and probabilistic load-shedding mechanisms for high-concurrency Model Context Protocol servers.
---

# MCP Server Load Shedding

## Objective
Maintain responsiveness and prevent cascading failures across agent swarm tool calls during CPU/memory spikes or downstream API throttling.

## Shedding Policy
1. **Critical Path**: High-priority tool calls (e.g., auth, safety verification) are always processed.
2. **Speculative Calls**: Auxiliary read tools are rejected with HTTP 503 / JSON-RPC error `-32001` (Server Overloaded) when queue depth exceeds threshold.\n