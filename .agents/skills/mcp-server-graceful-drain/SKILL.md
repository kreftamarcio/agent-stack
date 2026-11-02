---
name: mcp-server-graceful-drain
description: Manages graceful drain of in-flight MCP JSON-RPC requests prior to process termination.
---

# MCP Server Graceful Drain

## Objective
Ensures zero dropped requests during rolling updates or deployments by rejecting new requests with status 503 while allowing in-flight JSON-RPC transactions to resolve completely.

## Drain Sequence
1. Set server state to `DRAINING`.
2. Wait for `in_flight_requests == 0` or timeout limit (30s).
3. Send SIGTERM to server process.
