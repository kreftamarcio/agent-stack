---
name: mcp-tool-timeout-cascading-isolator
description: Bulkhead isolation and circuit breaking preventing cascading tool timeouts in multi-agent swarms.
---

# MCP Tool Timeout Cascading Isolator

## Objective
Prevent an unrecoverable stall in a single auxiliary tool (e.g. web search) from causing the entire multi-agent orchestration loop to crash.

## Bulkhead Pattern
Assign independent concurrency permits and per-tool timeout boundaries. When a tool trips its timeout limit, substitute with a synthetic failure response and allow parent agents to proceed with degradation plans.
