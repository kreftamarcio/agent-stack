---
name: mcp-sse-last-event-replay-buffer
description: Server-side sliding replay buffer maintaining historical SSE event IDs for seamless reconnect replay.
---

# MCP SSE Last-Event Replay Buffer

## Objective
Enable disconnected MCP clients to resume event streams without missing progress notifications or tool results during transient network drops.

## Replay Flow
1. Server stores last 500 SSE messages in an in-memory ring buffer.
2. Client reconnects with `Last-Event-ID: evt-482`.
3. Server replays messages with ID > `evt-482` before resuming real-time streaming.
