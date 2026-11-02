---
name: mcp-jsonrpc-batch-response-correlator
description: Asynchronous correlation and reassembly of out-of-order JSON-RPC batch responses back to originating agent tool invocations.
---

# MCP JSON-RPC Batch Response Correlator

## Objective
Ensure that asynchronous batch responses returned over multiplexed MCP connections correctly resolve corresponding promises without race conditions.

## Correlation Protocol
Map each incoming response item by its `id` key against an active pending request table:
```typescript
const pending = new Map<string | number, (res: any) => void>();
responseBatch.forEach(res => {
  const handler = pending.get(res.id);
  if (handler) handler(res);
});
```
