---
name: mcp-sse-heartbeat-keepalive
description: Periodic SSE heartbeat comment frames preventing gateway proxy timeouts on idle Model Context Protocol connections.
---

# MCP SSE Heartbeat Keepalive

## Objective
Prevent intermediate HTTP reverse proxies (e.g., Cloudflare, NGINX) from prematurely terminating long-running SSE connections with 504 Gateway Timeout during heavy agent inference delays.

## Protocol Standard
Every 15 seconds of silence, transmit a non-semantic comment frame:
```http
: ping


```
