---
name: mcp-sse-reconnection-backoff
description: Jittered exponential backoff and Last-Event-ID resumption for persistent Model Context Protocol SSE sessions.
---

# MCP SSE Reconnection Backoff

## Objective
Prevent thundering herd load spikes on MCP SSE gateway proxies during transient network drops while guaranteeing zero message loss.

## Resumption Mechanism
- Save `Last-Event-ID` on every received SSE packet.
- Upon disconnect, wait $t = \min(t_{\max}, t_{\text{base}} \times 2^{\text{attempt}}) \pm \text{jitter}$.
- Reconnect sending `Last-Event-ID` header to resume event replay.
