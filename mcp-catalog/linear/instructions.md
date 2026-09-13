# Linear MCP Server Best Practices & Workflows

## Authentication
Connected via official Linear remote MCP (`https://mcp.linear.app/mcp`) with Personal API Key (`LINEAR_API_KEY` / `LINEAR_ACCESS_TOKEN`).
- Organization: Columsch (`columsch`)
- Default Team Key: COL

## Core Workflows
1. **Issue Management:**
   - Use `list_issues` or `get_issue` to inspect tickets.
   - Use `save_issue` to create or update tickets with titles, descriptions, priorities, and assignees.
2. **Project & Cycles:**
   - Use `list_projects` / `save_project` to organize initiatives.
   - Use `list_cycles` to track sprints.
3. **Comments & Updates:**
   - Use `save_comment` to post updates on issues.
