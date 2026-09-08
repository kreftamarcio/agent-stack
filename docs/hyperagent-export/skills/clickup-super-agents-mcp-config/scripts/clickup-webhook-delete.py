#!/usr/bin/env python3
"""Delete a ClickUp webhook by ID via the public API.

Requires: CLICKUP_API_KEY (personal token starting with pk_).

Usage:
  export CLICKUP_API_KEY=pk_your_token
  python3 clickup-webhook-delete.py WEBHOOK_ID
"""
import os
import sys
import json
import requests

API_KEY = os.environ.get("CLICKUP_API_KEY")
BASE_URL = "https://api.clickup.com/api/v2"


def delete_webhook(webhook_id):
    if not API_KEY:
        print(json.dumps({"error": "CLICKUP_API_KEY not set"}))
        return
    if not webhook_id:
        print(json.dumps({"error": "WEBHOOK_ID argument required"}))
        return

    headers = {"Authorization": API_KEY, "Content-Type": "application/json"}
    url = f"{BASE_URL}/webhook/{webhook_id}"

    try:
        resp = requests.delete(url, headers=headers)
        if resp.status_code == 200:
            print(json.dumps({"status": "deleted", "webhook_id": webhook_id}))
        else:
            try:
                data = resp.json()
            except Exception:
                data = resp.text
            print(json.dumps({
                "error": f"HTTP {resp.status_code}",
                "details": data,
            }))
    except requests.RequestException as e:
        print(json.dumps({"error": str(e)}))


def main():
    webhook_id = sys.argv[1] if len(sys.argv) > 1 else None
    delete_webhook(webhook_id)


if __name__ == "__main__":
    main()