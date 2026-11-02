---
name: mcp-server-load-balancer
description: Round-robin and least-connection load balancing pattern across parallel local MCP daemon instances.
---

# MCP Server Load Balancer

## Objective
Distribute high-throughput tool calling workloads across multiple replica worker processes without socket bottlenecking.

## Routing Strategies
1. **Round-Robin**: Rotates requests evenly across active process IDs.
2. **Least-Connection**: Dispatches incoming calls to worker with lowest active inflight queries.
