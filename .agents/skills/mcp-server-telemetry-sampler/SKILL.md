---
name: mcp-server-telemetry-sampler
description: Uniform reservoir sampling algorithm for MCP server latency and payload metric telemetry.
---

# MCP Server Telemetry Sampler

## Objective
Uniformly samples latency measurements into a fixed-size buffer under high-throughput MCP workloads using Algorithm R reservoir sampling without memory leaks.

## Algorithm
- Maintain reservoir buffer of fixed capacity $K = 100$.
- For $i$-th item ($i > K$), replace item at random index $j \in [0, i-1]$ if $j < K$.
