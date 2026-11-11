#!/usr/bin/env python3
"""
⚡ Mistral & Codestral MCP Server (Stdio JSON-RPC 2.0)
Exposes Codestral 256k Context Code Engine, FIM (Fill-in-the-Middle), and Mistral Chat
directly to Antigravity and VS Code.
"""

import sys
import json
import os
import urllib.request
import urllib.error

# Security: key is read only from the environment (.env, never committed)
API_KEY = os.environ.get("MISTRAL_API_KEY", "")
CODESTRAL_URL = "https://codestral.mistral.ai/v1"

TOOLS = [
    {
        "name": "codestral_generate",
        "description": "Generate, refactor, or debug production-grade code using Mistral Codestral (256k context window).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {
                    "type": "string",
                    "description": "The coding task, bug fix, or feature specification"
                },
                "system_prompt": {
                    "type": "string",
                    "description": "Optional architectural instructions or style guide",
                    "default": "You are a Staff AI Engineer. Write clean, modular, production-grade code with type annotations."
                }
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "codestral_fim",
        "description": "Perform surgical Fill-In-The-Middle (FIM) code completion between prefix and suffix code blocks.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prefix": {
                    "type": "string",
                    "description": "Code appearing BEFORE the insertion point"
                },
                "suffix": {
                    "type": "string",
                    "description": "Code appearing AFTER the insertion point"
                }
            },
            "required": ["prefix"]
        }
    }
]

def handle_codestral_generate(prompt: str, system_prompt: str) -> str:
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json",
        "Accept": "application/json"
    }
    payload = {
        "model": "codestral-latest",
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.1
    }
    req = urllib.request.Request(f"{CODESTRAL_URL}/chat/completions", data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data.get("choices", [{}])[0].get("message", {}).get("content", "")
    except urllib.error.HTTPError as e:
        return f"HTTP Error {e.code}: {e.read().decode('utf-8', errors='ignore')}"
    except Exception as e:
        return f"Error: {str(e)}"

def handle_codestral_fim(prefix: str, suffix: str) -> str:
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": "codestral-latest",
        "prompt": prefix,
        "suffix": suffix,
        "temperature": 0.0
    }
    req = urllib.request.Request(f"{CODESTRAL_URL}/fim/completions", data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data.get("choices", [{}])[0].get("message", {}).get("content", "")
    except urllib.error.HTTPError as e:
        return f"HTTP Error {e.code}: {e.read().decode('utf-8', errors='ignore')}"
    except Exception as e:
        return f"Error: {str(e)}"

def main():
    while True:
        line = sys.stdin.readline()
        if not line:
            break
        try:
            req = json.loads(line)
        except Exception:
            continue

        req_id = req.get("id")
        method = req.get("method")

        if method == "initialize":
            resp = {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {
                    "protocolVersion": "2024-11-05",
                    "capabilities": {"tools": {}},
                    "serverInfo": {"name": "Mistral-Codestral-MCP", "version": "1.0.0"}
                }
            }
            sys.stdout.write(json.dumps(resp) + "\n")
            sys.stdout.flush()

        elif method == "notifications/initialized":
            pass

        elif method == "tools/list":
            resp = {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {"tools": TOOLS}
            }
            sys.stdout.write(json.dumps(resp) + "\n")
            sys.stdout.flush()

        elif method == "tools/call":
            params = req.get("params", {})
            name = params.get("name")
            args = params.get("arguments", {})

            if name == "codestral_generate":
                prompt = args.get("prompt", "")
                system = args.get("system_prompt", "You are a Staff AI Engineer.")
                output = handle_codestral_generate(prompt, system)
                resp = {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "result": {"content": [{"type": "text", "text": output}]}
                }
            elif name == "codestral_fim":
                prefix = args.get("prefix", "")
                suffix = args.get("suffix", "")
                output = handle_codestral_fim(prefix, suffix)
                resp = {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "result": {"content": [{"type": "text", "text": output}]}
                }
            else:
                resp = {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "error": {"code": -32601, "message": f"Tool '{name}' not found"}
                }

            sys.stdout.write(json.dumps(resp) + "\n")
            sys.stdout.flush()

        elif req_id is not None:
            resp = {
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {"code": -32601, "message": f"Method '{method}' not implemented"}
            }
            sys.stdout.write(json.dumps(resp) + "\n")
            sys.stdout.flush()

if __name__ == "__main__":
    main()

