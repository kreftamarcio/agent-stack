---
name: mcp-jsonrpc-batch-pipelining
description: JSON-RPC 2.0 batch pipelining protocol over Model Context Protocol to execute multi-tool invocations in a single network round-trip.
---

# MCP JSON-RPC Batch Pipelining

## Objective
Eliminate latency overhead during parallel tool calling by transmitting array-batched JSON-RPC execution requests over stdio or SSE transports.

## Batch Payload Schema
```json
[
  { "jsonrpc": "2.0", "method": "tools/call", "params": { "name": "read_file", "arguments": { "path": "/etc/hosts" } }, "id": 1 },
  { "jsonrpc": "2.0", "method": "tools/call", "params": { "name": "read_file", "arguments": { "path": "/etc/resolv.conf" } }, "id": 2 }
]
```
