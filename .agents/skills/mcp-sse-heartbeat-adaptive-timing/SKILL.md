---
name: mcp-sse-heartbeat-adaptive-timing
description: Dynamically modulating Server-Sent Events heartbeat ping frequencies based on connection round-trip latency.
---

# MCP SSE Heartbeat Adaptive Timing

## Objective
Maintain zero-disconnect SSE connections while minimizing TCP frame overhead on mobile or edge-network agent clients.

## Adaptive Schedule
- Low Latency ($< 50\text{ms}$): Ping every 25 seconds.
- High Latency / Jitter ($> 200\text{ms}$): Accelerate ping to every 8 seconds.
