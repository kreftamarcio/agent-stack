#!/usr/bin/env python3
"""List all webhooks created via the ClickUp API for a given Workspace.

Requires: CLICKUP_API_KEY (personal token starting with pk_) and
          CLICKUP_WORKSPACE_ID (the team_id from your Workspace settings).

Usage:
  export CLICKUP_API_KEY=pk_your_token
  export CLICKUP_WORKSPACE_ID=123456
  python3 clickup-webhook-manage.py list
"""
import os
import sys
import json
import requests

API_KEY = os.environ.get("CLICKUP_API_KEY")
WORKSPACE_ID = os.environ.get("CLICKUP_WORKSPACE_ID")
BASE_URL = "https://api.clickup.com/api/v2"


def get_headers():
    if not API_KEY:
        return None
    return {"Authorization": API_KEY, "Content-Type": "application/json"}


def list_webhooks():
    headers = get_headers()
    if not headers:
        print(json.dumps({"error": "CLICKUP_API_KEY not set"}))
        return
    if not WORKSPACE_ID:
        print(json.dumps({"error": "CLICKUP_WORKSPACE_ID not set"}))
        return

    url = f"{BASE_URL}/team/{WORKSPACE_ID}/webhook"
    try:
        resp = requests.get(url, headers=headers)
        data = resp.json()
        if resp.status_code != 200:
            print(json.dumps({"error": f"HTTP {resp.status_code}", "details": data}))
            return
        webhooks = data.get("webhooks", [])
        summary = []
        for w in webhooks:
            summary.append({
                "id": w.get("id"),
                "endpoint": w.get("endpoint"),
                "events": w.get("events", []),
                "health": w.get("health", {}),
                "space_id": w.get("space_id"),
                "folder_id": w.get("folder_id"),
                "list_id": w.get("list_id"),
                "task_id": w.get("task_id"),
            })
        print(json.dumps({"webhooks": summary, "count": len(summary)}, indent=2))
    except requests.RequestException as e:
        print(json.dumps({"error": str(e)}))


def main():
    action = sys.argv[1] if len(sys.argv) > 1 else "list"
    if action == "list":
        list_webhooks()
    else:
        print(json.dumps({"error": f"Unknown action '{action}'. Use: list"}))


if __name__ == "__main__":
    main()