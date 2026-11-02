---
name: mcp-server-health-monitor
description: Watchdog process architecture and health-check supervisor for local Model Context Protocol server daemons.
---

# MCP Server Health Monitor

## Objective
Supervise and auto-restart local MCP server processes that encounter memory leaks or unhandled socket terminations.

## Protocol
1. **Periodic Ping**: Send `ping` JSON-RPC request every 30 seconds.
2. **Heartbeat Timeout**: If no response in 5 seconds, register failure counter.
3. **Graceful Restart**: Terminate frozen PID and respawn subprocess cleanly.
