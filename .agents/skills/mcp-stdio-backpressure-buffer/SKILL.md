---
name: mcp-stdio-backpressure-buffer
description: Bounded queue backpressure management preventing memory ballooning during high-volume tool stdout streaming.
---

# MCP Stdio Backpressure Buffer

## Objective
Prevent out-of-memory errors in parent orchestrator processes when child MCP tools produce high-velocity stdout streams faster than the LLM consumer reads them.

## Backpressure Mechanism
Implement high-watermark ($16\text{MB}$) and low-watermark ($4\text{MB}$) flow control pausing stdout pipe reads when the buffer exceeds limits.
