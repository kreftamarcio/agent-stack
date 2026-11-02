---
name: mcp-jsonrpc-notification-multiplexer
description: Non-blocking one-way JSON-RPC notification multiplexing across active Model Context Protocol channels.
---

# MCP JSON-RPC Notification Multiplexer

## Objective
Broadcast asynchronous system status events (e.g., `notifications/progress`, `notifications/roots/list_changed`) without blocking request-response tool calls.

## Frame Specification
Notifications omit the `id` field per JSON-RPC 2.0:
```json
{
  "jsonrpc": "2.0",
  "method": "notifications/progress",
  "params": { "progressToken": "t-1", "progress": 50, "total": 100 }
}
```
