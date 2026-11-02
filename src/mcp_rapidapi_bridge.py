#!/usr/bin/env python3
"""
⚡ RapidAPI Remote MCP Stdio Bridge
Bridges standard MCP stdio JSON-RPC directly to RapidAPI's official MCP Gateway:
https://mcp.rapidapi.com
Usage:
  mcp_rapidapi_bridge.py <x-api-host> [x-api-key]
"""

import sys
import json
import urllib.request
import argparse

DEFAULT_KEY = os.getenv("RAPIDAPI_KEY", "")
RAPIDAPI_MCP_URL = "https://mcp.rapidapi.com"

def forward_request(host: str, key: str, payload: dict) -> dict:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        RAPIDAPI_MCP_URL,
        data=data,
        headers={
            "x-api-host": host,
            "x-api-key": key,
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": "Antigravity-RapidAPI-Bridge/1.0"
        },
        method="POST"
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("host", nargs="?", default="deepscan1.p.rapidapi.com", help="Target RapidAPI Host")
    parser.add_argument("--key", default=DEFAULT_KEY, help="RapidAPI Key")
    args = parser.parse_args()

    while True:
        line = sys.stdin.readline()
        if not line:
            break
        try:
            req = json.loads(line)
        except Exception:
            continue

        method = req.get("method")
        if method == "notifications/initialized":
            continue

        try:
            res = forward_request(args.host, args.key, req)
        except Exception as e:
            res = {
                "jsonrpc": "2.0",
                "id": req.get("id"),
                "error": {"code": -32000, "message": str(e)}
            }

        sys.stdout.write(json.dumps(res) + "\n")
        sys.stdout.flush()

if __name__ == "__main__":
    main()
