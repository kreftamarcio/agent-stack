#!/usr/bin/env python3
"""Create a ClickUp webhook via the public API to monitor Workspace events.

Requires: CLICKUP_API_KEY (personal token starting with pk_) and
          CLICKUP_WORKSPACE_ID (the team_id from your Workspace settings).

Usage:
  export CLICKUP_API_KEY=pk_your_token
  export CLICKUP_WORKSPACE_ID=123456
  python3 clickup-webhook-create.py ENDPOINT_URL [events] [scope_id]

  ENDPOINT_URL  Your webhook receiver URL (must be https)
  events        Comma-separated event names (default: *)  e.g. taskCreated,taskUpdated
  scope_id      Optional: space_id, folder_id, list_id, or task_id to narrow scope
                (only one location level per webhook)

Examples:
  python3 clickup-webhook-create.py https://example.com/hook taskCreated,taskUpdated
  python3 clickup-webhook-create.py https://example.com/hook '*' 9876
"""
import os
import sys
import json
import requests

API_KEY = os.environ.get("CLICKUP_API_KEY")
WORKSPACE_ID = os.environ.get("CLICKUP_WORKSPACE_ID")
BASE_URL = "https://api.clickup.com/api/v2"


def create_webhook(endpoint_url, events_list, scope_id=None):
    if not API_KEY:
        print(json.dumps({"error": "CLICKUP_API_KEY not set"}))
        return
    if not WORKSPACE_ID:
        print(json.dumps({"error": "CLICKUP_WORKSPACE_ID not set"}))
        return
    if not endpoint_url:
        print(json.dumps({"error": "ENDPOINT_URL argument required"}))
        return

    if not events_list:
        events_list = ["*"]

    body = {
        "endpoint": endpoint_url,
        "events": events_list,
    }

    # If a scope_id is provided, include it in the body.
    # The caller is responsible for knowing whether it's a space/folder/list/task id.
    # The most specific location applies per ClickUp docs.
    if scope_id:
        body["list_id"] = scope_id  # default to list-level scoping

    headers = {"Authorization": API_KEY, "Content-Type": "application/json"}
    url = f"{BASE_URL}/team/{WORKSPACE_ID}/webhook"

    try:
        resp = requests.post(url, headers=headers, json=body)
        data = resp.json()
        if resp.status_code not in (200, 201):
            print(json.dumps({"error": f"HTTP {resp.status_code}", "details": data}))
            return
        webhook = data.get("webhook", data)
        result = {
            "id": webhook.get("id"),
            "endpoint": webhook.get("endpoint"),
            "events": webhook.get("events", []),
            "secret": webhook.get("secret"),
            "team_id": webhook.get("team_id"),
            "status": "created",
        }
        print(json.dumps(result, indent=2))
    except requests.RequestException as e:
        print(json.dumps({"error": str(e)}))


def main():
    endpoint_url = sys.argv[1] if len(sys.argv) > 1 else None
    events_arg = sys.argv[2] if len(sys.argv) > 2 else "*"
    scope_id = sys.argv[3] if len(sys.argv) > 3 else None

    events_list = [e.strip() for e in events_arg.split(",")] if events_arg != "*" else ["*"]
    create_webhook(endpoint_url, events_list, scope_id)


if __name__ == "__main__":
    main()