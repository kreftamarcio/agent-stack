---
name: mcp-jsonrpc-cancellation-token
description: Standardized handling of $/cancelRequest notifications to abort running Model Context Protocol tool processes.
---

# MCP JSON-RPC Cancellation Token

## Objective
Enable client agents to cancel long-running, stalled, or superseded tool computations without killing the parent MCP server process.

## Protocol Schema
```json
{
  "jsonrpc": "2.0",
  "method": "$/cancelRequest",
  "params": { "requestId": "req-1029" }
}
```
