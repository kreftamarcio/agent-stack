---
name: mcp-notification-handler
description: Asynchronous event handling for Model Context Protocol push notifications.
---

# MCP Notification Handler

## Objective
Process incoming MCP notifications (`notifications/message`, `notifications/resources/list_changed`) without blocking agent execution.

## Directives
1. Handle notifications asynchronously in background event loops.
2. Maintain idempotency keys to deduplicate repeated webhook broadcasts.
3. Debounce rapid-fire file change notifications (default: 250ms).
