---
name: mcp-server-telemetry-collector
description: High-resolution latency profiling and payload byte counting for Model Context Protocol servers.
---

# MCP Server Telemetry Collector

## Objective
Profile execution overhead and network bandwidth consumption across all registered tools and resource handlers.

## Metrics Harvested
- **Invocation Count**: Total executions per tool name.
- **Duration (ms)**: End-to-end tool execution latency.
- **Inbound Bytes**: Payload size of input parameters.
- **Outbound Bytes**: Size of returned tool result string.
