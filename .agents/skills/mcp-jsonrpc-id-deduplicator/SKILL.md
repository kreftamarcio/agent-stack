---
name: mcp-jsonrpc-id-deduplicator
description: Sliding window message ID deduplication preventing duplicate tool executions during client transport retries.
---

# MCP JSON-RPC ID Deduplicator

## Objective
Guarantee idempotency for non-idempotent MCP mutations (e.g., payments, database writes, git pushes) across transient connection resets.

## Ring Buffer Architecture
Maintain an in-memory LRU or ring buffer of the last $N = 10,000$ processed `id` keys. If a retransmitted request ID is encountered, return the cached result.
