---
name: mcp-tool-rate-limit-token-bucket
description: Thread-safe token bucket rate-limiter enforcing per-minute tool execution quotas in MCP servers.
---

# MCP Tool Rate-Limit Token Bucket

## Objective
Prevent automated subagents from exhausting third-party API quotas or causing 429 penalties by throttling tool invocations via token buckets.

## Algorithm
- Bucket Capacity: $B = 30$ permits.
- Refill Rate: $r = 0.5$ permits/second (30/minute).
- Invocations requiring permits block or reject with `-32000 Rate Limit Exceeded`.
