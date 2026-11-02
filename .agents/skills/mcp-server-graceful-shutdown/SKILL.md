---
name: mcp-server-graceful-shutdown
description: Signal-handling pattern (SIGTERM/SIGINT) ensuring inflight tool calls complete before daemon shutdown.
---

# MCP Server Graceful Shutdown

## Objective
Prevent corrupted database writes and broken socket pipelines by allowing active tool calls up to 10 seconds to finish upon process termination signals.

## Directives
1. Trap `SIGTERM` and `SIGINT` signals.
2. Stop accepting new `tools/call` invocations immediately.
3. Drain active inflight task queues before terminating process.
