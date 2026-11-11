#!/usr/bin/env python3
"""
🔥 Mistral & Codestral Python Client
Features: 256k Context Window, FIM (Fill-in-the-Middle), SOTA Code Generation & Refactoring.
"""

import os
import json
import urllib.request
import urllib.error

# Security: key is read only from the environment (.env, never committed)
DEFAULT_MISTRAL_KEY = os.environ.get("MISTRAL_API_KEY", "")
CODESTRAL_BASE_URL = "https://codestral.mistral.ai/v1"
MISTRAL_BASE_URL = "https://api.mistral.ai/v1"

class CodestralAI:
    def __init__(self, api_key: str = None):
        self.api_key = api_key or DEFAULT_MISTRAL_KEY

    def code_chat(self, prompt: str, system_prompt: str = "You are an elite Staff Software Engineer. Write clean, production-grade code.") -> dict:
        url = f"{CODESTRAL_BASE_URL}/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.api_key}",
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
        req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return {
                    "success": True,
                    "model": data.get("model"),
                    "content": data.get("choices", [{}])[0].get("message", {}).get("content", ""),
                    "usage": data.get("usage", {})
                }
        except urllib.error.HTTPError as e:
            return {"success": False, "status": e.code, "error": e.read().decode("utf-8", errors="ignore")}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def fim(self, prompt: str, suffix: str = "") -> dict:
        """Fill-In-The-Middle (FIM) para autocomplete cirúrgico"""
        url = f"{CODESTRAL_BASE_URL}/fim/completions"
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "codestral-latest",
            "prompt": prompt,
            "suffix": suffix,
            "temperature": 0.0
        }
        req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return {
                    "success": True,
                    "completion": data.get("choices", [{}])[0].get("message", {}).get("content", "")
                }
        except Exception as e:
            return {"success": False, "error": str(e)}

if __name__ == "__main__":
    client = CodestralAI()
    res = client.code_chat("Write a fast binary search in Python with type annotations.")
    if res.get("success"):
        print("✅ Codestral Output:\n", res.get("content")[:300], "...")
    else:
        print("❌ Error:", res)

