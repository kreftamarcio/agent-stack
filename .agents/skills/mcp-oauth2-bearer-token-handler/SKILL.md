---
name: mcp-oauth2-bearer-token-handler
description: Automated OAuth2 token refresh, secure vault retrieval, and Authorization header injection for MCP transports.
---

# MCP OAuth2 Bearer Token Handler

## Objective
Prevent authentication expired errors during long-running agent workflows communicating with secured third-party MCP endpoints.

## Refresh Flow
1. Check token expiration with a 60-second safety window.
2. If expired, request new access token using client credentials or refresh token.
3. Inject `Authorization: Bearer <token>` into outgoing SSE/HTTP requests.
