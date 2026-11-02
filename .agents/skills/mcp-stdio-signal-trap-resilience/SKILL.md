---
name: mcp-stdio-signal-trap-resilience
description: Robust POSIX signal trapping (SIGINT, SIGTERM, SIGPIPE) preventing zombie processes in stdio MCP servers.
---

# MCP Stdio Signal Trap Resilience

## Objective
Ensure MCP subprocess servers cleanly flush buffers and terminate promptly when parent LLM orchestrators cancel tool execution or close pipes.

## Signal Trapping Architecture
- **SIGPIPE**: Handle broken pipe exceptions gracefully without raising unhandled traceback noise.
- **SIGTERM / SIGINT**: Execute cleanup hooks and close open file descriptors within a 3-second grace period before hard exit.
