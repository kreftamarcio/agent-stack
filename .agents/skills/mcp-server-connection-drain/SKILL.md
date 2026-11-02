---
name: mcp-server-connection-drain
description: Connection draining methodology for zero-downtime hot-reloading of Model Context Protocol tool servers.
---

# MCP Server Connection Drain

## Objective
Seamlessly deploy updated tool definitions without breaking ongoing agent reasoning turns.

## Protocol
1. Spawn new MCP server subprocess on standby socket.
2. Mark legacy server as draining (reject new calls, complete existing).
3. Switch client router to new socket once inflight queue drains to zero.
4. Terminate legacy server process cleanly.
