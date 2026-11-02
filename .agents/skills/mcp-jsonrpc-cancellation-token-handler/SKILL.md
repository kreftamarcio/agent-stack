---
name: mcp-jsonrpc-cancellation-token-handler
description: Implements $/cancelRequest notification handling in MCP tool servers to abort long-running tasks.
---

# MCP JSON-RPC Cancellation Token Handler

## Objective
Enables clients to cleanly cancel heavy background tool calls (e.g., recursive scraping, massive queries) without disconnecting the underlying JSON-RPC transport.

## Protocol Specification
```json
{
  "jsonrpc": "2.0",
  "method": "$/cancelRequest",
  "params": {
    "requestId": "task-789"
  }
}
```
