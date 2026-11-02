---
name: mcp-client-connection-pool
description: Connection pooling and socket reuse patterns for high-throughput Model Context Protocol client swarms.
---

# MCP Client Connection Pool

## Objective
Eliminate cold-start process spawn latency by pooling persistent stdio processes and SSE connections across agent turns.

## Design Rules
1. Maintain warm pool of active MCP server processes (default: 3-5 standby).
2. Health-check connections before borrowing from pool.
3. Recycle processes after 500 requests or memory threshold.
