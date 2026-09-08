---
name: clickup-super-agents-mcp-config
title: "ClickUp Super Agents, Autopilot Agents and External MCP Server Configuration"
description: "Configure ClickUp Super Agents, Autopilot Agents, external MCP servers, webhook Automations, and GitLab integration. Use when: setting up AI agents in ClickUp, connecting external tools via MCP, creating webhook-based automations, or linking GitLab with ClickUp tasks. Capabilities: agent configuration guidance, MCP server connection, webhook management via API, GitLab task-linking helpers."
authType: api_key
tags: "[\"clickup\",\"super-agents\",\"mcp\",\"automations\",\"gitlab-integration\"]"
whenToUse: "When configuring, porting or troubleshooting a ClickUp Super Agent or Autopilot Agent, connecting an external MCP server to a ClickUp Workspace, or wiring ClickUp Automations to external systems"
isPinned: false
---

# ClickUp Super Agents, Autopilot Agents, MCP Servers & Webhooks

## Overview

ClickUp provides two types of AI agents — **Super Agents** (cross-location, flexible, human-like AI teammates) and **Autopilot Agents** (location-specific, trigger-based automation agents). Both can be extended with external tools via **MCP (Model Context Protocol) servers** and can participate in **Automations** including webhook actions. The **GitLab integration** enables automatic linking of GitLab commits, branches, and merge requests to ClickUp tasks.

**Prerequisites:** Activate the AI ClickApp in your Workspace. To interact with Super Agents via Chat, also activate the Chat ClickApp. Feature availability varies by plan and user role.

---

## 1. Super Agents

### What Are Super Agents?

Super Agents are AI-powered teammates that adapt to your Workspace with intelligence and human-like interactions. They can work across multiple locations (Spaces, Folders, Lists, Chat) and be triggered manually, on schedules, or via Automations.

### Super Agent Profile Sections

Every Super Agent has a profile with five configurable sections:

| Section | Description | Required? |
|---------|-------------|-----------|
| **Instructions** | Define the agent's role, objectives, and steps to achieve outcomes. Written in natural language. | Yes (always) |
| **Triggers** | Define when and how the agent takes action. Trigger-specific instructions supplement primary instructions. | No (but needed for action) |
| **Skills** | Tools the agent can use to perform jobs. Add/remove toolsets or individual tools. | No (Default tools provided) |
| **Knowledge** | Data sources the agent can access: Workspace data, external sources, help articles, connected apps, web. | No |
| **Memory** | Infinite memory with subtypes. Configurable per agent. | No |

### Creating a Super Agent

**Option A — Natural-language builder (recommended for beginners):**
1. Open the AI Hub.
2. Start the Super Agent builder.
3. Describe what you want in natural language; the builder customizes behavior, knowledge, and skills.

**Option B — From scratch:**
1. Open the AI Hub → create new Super Agent.
2. Configure each profile section manually.
3. Save.

**Editing:** You can edit at any time from the agent's profile (click the agent's avatar in AI Hub, or from a task comment / Chat message / DM).

### Trigger Types

Super Agents can be triggered using any combination of:

| Trigger | How It Works |
|---------|-------------|
| **Mention** | @mention the agent in task comments, Doc comments, or Chat |
| **Direct Message (DM)** | Trigger in a private DM conversation |
| **Assign task** | Set the agent as a task assignee |
| **Scheduled** | Hourly, daily, weekly, monthly, or custom schedule. Can set start/end dates. Runs as the creating user. |
| **Automated** | Triggered by ClickUp Automations (use "Launch Super Agent" action) |

Each trigger can have its own **trigger-specific instructions** that supplement the primary instructions.

### Memory Types

| Memory Type | Description |
|-------------|-------------|
| **Recent** | Private short-term memory of recent work. Only recalls memories each user already has access to. |
| **Preferences** | Learns from user feedback. Asks for approval before storing memories. |
| **Intelligence** | Automatically learns and stores helpful memories at its own discretion. |

### Super Agent Best Prompting Practices

**Treat the agent like a new employee.** Structure your instructions with these sections:

1. **Role and Objective** — Define the agent's persona and what it should do.
   - *Good:* "You are a content agent focused on product features."
   - *Optimized:* "You are an insightful and creative agent focused on surfacing newly shipped product features, gathering information about those features, and translating that feature information into compelling sales angles for young professionals."

2. **Scope** — Define boundaries of the task.
   - Use **positive commands** first: "Stick to new product features by excluding bug fixes" (not "Exclude bug fixes").

3. **Next Steps** — Tell the agent which tools to use and how.
   - Example: "Ensure there is a task named 'Weekly Product Features' if not found, create it with the create task tool."

4. **Writing Guidance** — What to produce from gathered info.

5. **Output Format** — Template for how results should be formatted.

**Additional tips:**
- Use **delimiters** to label prompt sections (e.g., `<role>`, `</role>`)
- **Avoid shorthands and vague language** — be explicit
- Use **integrative and transformative language** — reference resources by name
- **Split up complex prompts** into smaller, focused instructions
- **Handle multiple scenarios** explicitly
- **Add structure** to long prompts with headers, bullet points, numbered steps

---

## 2. Autopilot Agents

### What Are Autopilot Agents?

Autopilot Agents (formerly Custom Agents) adapt to Workspace changes and autonomously act based on instructions. They are **location-specific** — created within a Space, Folder, Subfolder, List, or Chat Channel.

### Creating an Autopilot Agent

1. Open a Space, Folder, Subfolder, List, or Chat Channel.
2. Click the **Automate** button or lightning bolt icon (upper-right).
3. Click **Create Automation**.
4. Choose whether the agent triggers on **tasks, subtasks, or both** (upper-right of Trigger section).
5. Configure: **Trigger → Conditions (optional) → Action → Instructions → Knowledge → Tools**.
6. Optionally name the agent and add a description.
7. Click **Create**.
8. Test on representative data.

### Autopilot Agent Configuration

| Component | Details |
|-----------|---------|
| **Triggers** | Similar to Automation Triggers. Channel-based agents have different triggers than location-based agents. The "Every... On a schedule" trigger always applies to tasks and subtasks. |
| **Agent Conditions** | Required for every trigger except "Every... On a schedule." Written in natural language — define when the agent should or should not act. |
| **Automation Conditions** | Additional optional filters below the trigger. Agent only runs when all conditions are met. |
| **Action** | Set to "Do anything with AI" — combines with Instructions, Knowledge, and Tools. |
| **Instructions** | Always required. Use Brain to help craft, or follow prompting best practices. @mention people, tasks, Docs, locations, Custom Fields, or Chats directly. Provide output format/templates. |
| **Knowledge** | See Knowledge Sources table below. |
| **Tools** | Default tools are automatically included (required). Add toolsets or individual tools as needed. |

### Autopilot Agent Knowledge Sources

| Section | Option | Description |
|---------|--------|-------------|
| Workspace Access | All public Spaces | Required for agent to find info across Workspace. Won't access private locations with only this enabled. |
| | Add from Spaces | Select individual public/private Spaces, Folders, Subfolders, or Lists. |
| | Add task, Doc, Chat | Select specific tasks, Docs, and Chats (including private). |
| External Search | GPT-4.1 | Required for agent to provide responses. |
| | ClickUp Help Center | Answer questions about using ClickUp from Help Center articles. |
| | Apps | Other apps added to ClickUp with Connected Search. |

### Testing Autopilot Agents

- **Test on representative data** — not on tasks where someone is doing real work.
- Make **one change at a time** when improving.
- Trigger the agent and verify it acts as instructed.
- If not performing as expected: check instructions clarity, knowledge access, and tools.

---

## 3. Brain AI Tools & Toolsets

Tools enable AI features to perform jobs. They are available across **Brain AI, Autopilot Agents, and Super Agents** (availability varies by feature).

### Available Toolsets (Starter Kits)

| Toolset | Description | Included Tools |
|---------|-------------|----------------|
| **Docs** | Create/edit Docs, add pages | Create Doc, Create pages in Doc |
| **Tasks and subtasks** | Create tasks/subtasks, set properties | Add task to Lists, Create/edit Checklists, Create subtask, Create task, Load Custom Fields, Move to List, Post task comment, Update comment, Update task |
| **Comments** | Post comments to tasks or Channels (not available for Autopilot Agents) | Post Chat message, Post task comments |
| **Edit tasks** | Update tasks and properties, create subtasks | Add task to Lists, Create subtask, Move to List, Update task |
| **Create and edit images** | Create/edit images using AI | (AI image tools) |

### Key Individual Tools

| Tool | Description | Available In |
|------|-------------|-------------|
| Create Doc | Create a Doc | Brain, Autopilot, Super |
| Create task | Create new task with properties | Brain, Autopilot, Super |
| Create subtask | Create a subtask | Brain, Autopilot, Super |
| Create view | Create a view | Brain, Autopilot, Super |
| Deep Search | Thorough search across entire Workspace | Brain |
| Search web | Search the web | Brain, Autopilot, Super |
| Load web pages | Load and read web page content | Brain, Autopilot, Super |
| Post Chat message | Send messages to Chat Channels | Brain, Autopilot, Super |
| Catch me up | Summary of Chat Channel activity | Brain in Chat |

**Default tools** are automatically enabled when creating any agent and cannot be deactivated.

### Integrated (External) Tools

You can add tools from **Workspace connections** and **personal connections** to Agents. Available tools vary by app. Adding personal app knowledge to a Super Agent exposes that data to anyone who can interact with the agent.

---

## 4. Connecting External MCP Servers

### What Is MCP?

MCP (Model Context Protocol) lets you connect external tool servers (e.g., GitHub MCP, Atlassian MCP, your CRM's MCP server) to your ClickUp Workspace. Super Agents and Brain can then use MCP tools to take actions like creating CRM records, provisioning accounts, or syncing data — all from ClickUp.

### Prerequisites

- Available on **all plans** (for a limited time; pricing may change).
- Only **Workspace owners and admins** can set up Workspace connections.
- **Members** can set up personal connections if admins allow.
- Guests and limited members cannot set up integrations.
- MCP servers **must have a public URL**.
- Connections can only be made from the **ClickUp browser app**.

### Connection Types

| Type | Who Can Set Up | Visibility |
|------|---------------|------------|
| **Just for me** (Personal) | Members (if allowed by admins) | Only you can use tools from this connection |
| **For all members** (Workspace) | Owners and admins only | Everyone in Workspace can use tools |

### Connecting a Custom MCP Server

1. Open the App Center: Click Workspace avatar → Apps, or Global Navigation → More → Apps, or use "Open App Center" command in AI Command Bar.
2. In the App Center sidebar, select **MCP Servers**.
3. Click **Add Custom MCP Server**.
4. Choose connection type: **For all members** (Workspace) or **Just for me** (Personal).
5. Enter server details:
   - **Name** (required)
   - **URL** (required, must be public)
   - **Authentication method** (required)
   - Optionally: server icon and description
6. Complete authorization.

### Authentication Methods

| Method | How It Works |
|--------|-------------|
| **API key** | Enter your API key. Add custom headers if provider requires them. ClickUp connects and displays available tools. |
| **No authentication** | Direct connection. Add custom headers if needed. |
| **OAuth** | Redirected to provider's OAuth flow, then returned to ClickUp. Use redirect URL: `https://search.clickup-prod.com/connect/mcp` |
| **Advanced** | Customize Client ID, Client Secret, and Scopes for OAuth. |

### Using MCP Templates

ClickUp offers templates for popular MCP servers (e.g., GitHub MCP, Atlassian MCP):

1. Open App Center → MCP Servers.
2. Click the template you want.
3. Select **Personal** or **Workspace** tab.
4. Click **Connect**.
5. Complete authorization steps.

### Adding MCP Tools to Super Agents

After connecting an MCP server, its tools appear in the **AI Tools** section:

1. Open your Super Agent's profile.
2. In the **Skills** section, click **Add**.
3. Search for and select an MCP template, or click **Custom MCP Server**.
4. Add tools:
   - **Add all** — click at top of menu to add all MCP server tools.
   - **Individual tools** — select each one.
5. Save.

> **Tip:** If you mention a workflow involving an MCP server while building a Super Agent with the natural-language builder, the tools are automatically added after creation.

### Audit Logging

Workspace audit logs track MCP server lifecycle:
- Who connected/disconnected/updated an MCP server and when
- Whether connection is Workspace or personal
- Server name, URL, and authorization type

---

## 5. Automation Actions (Including Webhooks)

### How Automations Work

Automations = **Triggers** (when) + **Conditions** (optional filters) + **Actions** (what happens). Actions execute in order from top to bottom. Reorder via drag-and-drop.

### Agent-Related Automation Actions

| Agent | Action | Description |
|-------|--------|-------------|
| Super Agents | **Launch Super Agent** | Trigger a Super Agent via Automation. Can give the agent additional instructions per Automation. |
| Autopilot Agents | **Do anything with AI** | Build an Autopilot Agent with customizable Instructions, Knowledge, and Tools. |
| Both | **Create and edit items** | Create Docs/tasks/subtasks with AI, edit Custom Fields with AI. |

### Webhook Automation Actions

| Action | Description |
|--------|-------------|
| **Call webhook** (recommended) | ClickUp sends info about the trigger task to your external app. Use for new integrations. |
| **Call webhook (Legacy)** | Older webhook format. Use only for existing integrations. |

### Webhook Headers

| Header Key | Description | Value Example |
|------------|-------------|---------------|
| Accept | Response type expected | `application/json`, `text/html` |
| Authorization | Client credentials (e.g., JWT) | `abC0012.Efg34.hIj5` |
| Content-type | Media type (**only JSON supported**) | `application/json` |
| Referrer | Source URL | `http://www.example.com` |
| Custom | Custom key/value for payload security | Custom key and value |

> Header values are sensitive — once saved, you cannot view them again to edit.

### Creating a Webhook (UI Method)

**Create a webhook without an Automation:**
1. Open a Space/Folder/Subfolder/List.
2. Click **Automate** or lightning bolt icon.
3. Click **Manage Automations**.
4. Click the **Webhooks** tab.
5. Click **Create webhook**.
6. Enter title, description, webhook URL.
7. Select dynamic fields to include in URL.
8. Add custom headers (default: `Content-type=application/json`).
9. Add custom URL parameters (optional).
10. Click **Test webhook** to send an example payload.
11. Click **Create webhook**.

**Create a webhook while building an Automation:**
1. Click **Automate** → **Create Automation**.
2. Select **Call webhook** action.
3. Click **Create Webhook**.
4. Configure URL, headers, URL parameters.
5. Test webhook.
6. Finish configuring Automation Trigger and Conditions.
7. Click **Create**.

**Use an existing webhook in an Automation:**
1. Click **Automate** → **Create Automation**.
2. Select **Call webhook** action.
3. Select your webhook from the dropdown.
4. Click **Create**.

### Webhook Retry & Health

- Failed webhook calls are retried for **1 hour and 15 minutes**.
- During retries, calls show as "pending" in the **Automations Activity** tab.
- After activation, webhooks can be made inactive.
- If an external app is down, ClickUp may block the webhook call for security.

### Chat Automation Actions

| Action | Description |
|--------|-------------|
| Launch a ClickUp Agent | Trigger an agent from Chat |
| Call webhook | Send data to external app |
| Send a channel message | Message to a Chat Channel |
| Send a direct message | DM to a person |

---

## 6. ClickUp API Webhooks (Programmatic)

### When to Use API Webhooks vs. Automation Webhooks

| Type | Best For |
|------|----------|
| **API webhooks** | Broadly tracking all create/update/delete events for tasks, Lists, Folders, Spaces, Goals, and Targets |
| **Automation webhooks** | Precise control over Triggers and Conditions for sending data |

### API Authentication

**Personal Token (recommended for testing/scripts):**
- Token starts with `pk_`
- Header: `Authorization: pk_your_token`
- Get from: ClickUp Settings → Apps → API Token

**OAuth 2.0 (for apps serving multiple users):**
- Grant type: Authorization Code
- Auth URL: `https://app.clickup.com/api`
- Token URL: `https://api.clickup.com/api/v2/oauth/token`
- Header: `Authorization: Bearer {access_token}`

### Base URL

`https://api.clickup.com/api/v2`

### Webhook Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/v2/team/{team_id}/webhook` | Create webhook |
| GET | `/v2/team/{team_id}/webhook` | List webhooks (created by authenticated user) |
| DELETE | `/v2/webhook/{webhook_id}` | Delete webhook |

### Create Webhook Request Body

```json
{
  "endpoint": "https://yourdomain.com/webhook",
  "events": ["taskCreated", "taskUpdated", "taskStatusUpdated"],
  "space_id": 1234,
  "folder_id": 5678,
  "list_id": 9876,
  "task_id": "abc1234"
}
```

- `endpoint` (required): Your receiver URL (use https).
- `events` (required): Array of event names. Use `*` for all events.
- Location filters (optional): Only **one location per hierarchy level** per webhook. Most specific location applies.

### Available Webhook Events

**Task events:** `taskCreated`, `taskUpdated`, `taskDeleted`, `taskPriorityUpdated`, `taskStatusUpdated`, `taskAssigneeUpdated`, `taskDueDateUpdated`, `taskTagUpdated`, `taskMoved`, `taskCommentPosted`, `taskCommentUpdated`, `taskTimeEstimateUpdated`, `taskTimeTrackedUpdated`

**List events:** `listCreated`, `listUpdated`, `listDeleted`

**Folder events:** `folderCreated`, `folderUpdated`, `folderDeleted`

**Space events:** `spaceCreated`, `spaceUpdated`, `spaceDeleted`

**Goal/Target events:** `goalCreated`, `goalUpdated`, `goalDeleted`, `keyResultCreated`, `keyResultUpdated`, `keyResultDeleted`

### Webhook Payload Structure

```json
{
  "event": "taskStatusUpdated",
  "history_items": [
    {
      "id": "8a2f82db-...",
      "type": 6,
      "date": "1642740510345",
      "user": {"id": 183, "username": "John"},
      "before": "open",
      "after": "complete"
    }
  ],
  "task_id": "abc1234",
  "webhook_id": "7fa3ec74-..."
}
```

- Method: `POST` to your endpoint
- Content-Type: always `application/json`
- Idempotency key: `{webhook_id}:{history_item_id}`
- Each webhook has a unique **shared secret** for signature verification (returned at creation)
- `history_items[x].user.id` is an integer, not a string
- Unset boolean Custom Field values may be `NULL` instead of `false`
- Custom Field values are not normalized — cast to correct type

### Webhook Signature Verification

Each webhook event is signed with the webhook's shared secret using HMAC-SHA256. Verify the `X-Signature` header against the raw request body:

```python
import hmac, hashlib

def verify_signature(raw_body: bytes, signature: str, secret: str) -> bool:
    expected = hmac.new(
        secret.encode("utf-8"),
        raw_body,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
```

---

## 7. GitLab Integration

### Overview

Link GitLab projects to ClickUp Spaces so commits, branches, and merge requests are automatically associated with ClickUp tasks. Available on all plans.

### Connection Types

| Type | Who Sets Up | Features | Commands |
|------|------------|----------|----------|
| **Personal** | Members+ | Link previews, App panel in Task view | Open GitLab, Create New Branch, Create New MR, Create New Issue |
| **Workspace** | Owners/Admins | Sync Activity to Tasks, Update Task Status from GitLab, Link previews, App panel | (None — commands are personal-only) |

### Setup (3 Required Steps)

**Step 1: Connect GitLab**
1. App Center → search GitLab → select.
2. Choose Personal or Workspace tab.
3. Choose authorization: GitLab.com account or self-hosted URL.
4. Authorize ClickUp.

**Step 2: Attach GitLab projects to Workspace**
1. App Center → GitLab → Settings (upper-right).
2. Under "Connect Projects to Spaces" → click **Add project**.
3. Select project(s). Repeat for more.
- Only the connection owner can add projects.
- Set **individual permissions per project** (not group permissions) to ensure all projects display.
- Attaching a project does **not** give ClickUp users repo codebase access.

**Step 3: Link GitLab projects to ClickUp Spaces**
1. App Center → GitLab → Settings.
2. Under "Connect Projects to Spaces" → click the project name.
3. Click **Add Space** → select a Space. Repeat for more.
- Each Space can have multiple projects.
- Projects can be added/removed from Spaces at any time.

### Automatic Task Linking from GitLab

ClickUp automatically associates GitLab activity with tasks when you include a **valid ClickUp task ID** in any of:
- Merge request **title**
- Merge request **description**
- **Branch name**
- **Commit message**

When a task ID is in an MR, a comment with a link to the ClickUp task is posted in the MR (using the GitLab account of the integration setup user).

### Manual Task Linking from ClickUp

1. Open a task (must be in a Space linked to a GitLab project).
2. Click the **GitLab icon** on the right.
3. Copy suggested branch names / commit messages / task ID from the sidebar.
4. Click **Add GitLab link** → paste a GitLab URL → click **Add**.

### Creating GitLab Items from ClickUp

From a task in a linked Space, click **Add GitLab link** and choose:
- Create New GitLab Branch
- Create New GitLab Merge Request
- Create New GitLab Issue

Select a project when prompted.

### Updating Task Status from GitLab

Task statuses update automatically when you link a commit, push a commit, or create an MR — as long as a valid ClickUp task ID is included.

### Custom Branch Name Format

Only Workspace owners/admins can set a custom branch naming format. Multiple Workspace connections are allowed.

### GitLab Link Previews

- Pasting a GitLab link mid-sentence → inline preview (hover for details).
- Pasting on a new line → choose inline, live preview, or regular URL.
- Works in: task descriptions, comments, Docs, and Chat messages.
- Change preview type: hover → ellipsis (…) icon.

---

## Quick Reference: Agent Comparison

| Feature | Super Agents | Autopilot Agents |
|---------|-------------|------------------|
| Scope | Cross-location, Workspace-wide | Single location (Space/Folder/List/Channel) |
| Creation | AI Hub, natural-language builder or manual | Automations builder in specific location |
| Triggers | Mention, DM, Assign task, Scheduled, Automated | Task/subtask events, Chat message events, Schedule |
| Memory | Recent, Preferences, Intelligence | Not configurable (follows instructions) |
| MCP tools | Yes (add via Skills) | Yes (add via Tools) |
| Used in Automations | "Launch Super Agent" action | "Do anything with AI" action |
| Flexibility | High — adapts, refines itself | Moderate — follows defined triggers/conditions |
| Best for | Complex, cross-team workflows | Focused, location-specific automation |

---

## Common Pitfalls

1. **MCP server must have a public URL** — localhost or internal-only servers won't work.
2. **OAuth redirect URL** — Some MCP providers require registering `https://search.clickup-prod.com/connect/mcp` as the callback before connecting.
3. **Personal vs Workspace MCP connections** — Adding personal app knowledge to a Super Agent exposes that data to anyone who can interact with the agent. Review privacy implications.
4. **GitLab group permissions** — Use per-project permissions, not group permissions, or projects may not appear in App Center.
5. **GitLab task must be in a linked Space** — Automatic linking only works for tasks in Spaces connected to GitLab projects.
6. **Webhook header values are hidden after saving** — Save them securely elsewhere; you can't view them again.
7. **Webhook retry window** — Only 1 hour 15 minutes. If your endpoint is down longer, events are lost.
8. **One location per webhook** — API webhooks support only one location per hierarchy level. The most specific applies.
9. **Autopilot Agent testing** — Always test on representative data, not real work tasks. Make one change at a time.
10. **Prompt clarity** — Avoid shorthands, vague language, and negative-first commands. Be explicit and use positive framing.
