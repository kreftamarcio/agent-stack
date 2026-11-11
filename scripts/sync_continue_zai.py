#!/usr/bin/env python3
"""
sync_continue_zai.py
Sincroniza e autentica cirurgicamente as duas chaves da Z.AI no Continue.dev
em ~/.continue/.env, ~/.continue/config.yaml e ~/.continue/config.json.
"""
import json
import os
import yaml

continue_dir = os.path.expanduser("~/.continue")

# Segurança: as chaves são lidas apenas do ambiente (.env, nunca commitado)
key_1 = os.getenv("ZAI_API_KEY", "")
key_2 = os.getenv("ZAI_API_KEY_2", "")

# 1. Update .env
env_path = os.path.join(continue_dir, ".env")
env_vars = {
    "ZAI_API_KEY": key_1,
    "ZAI_API_KEY_1": key_1,
    "ZAI_API_KEY_2": key_2,
    "ZHIPU_API_KEY": key_1
}

existing_lines = []
if os.path.exists(env_path):
    with open(env_path, "r", encoding="utf-8") as f:
        existing_lines = f.readlines()

filtered_lines = [l for l in existing_lines if not any(l.startswith(k + "=") for k in env_vars)]
for k, v in env_vars.items():
    filtered_lines.append(f"{k}={v}\n")

with open(env_path, "w", encoding="utf-8") as f:
    f.writelines(filtered_lines)
print("[OK] ~/.continue/.env sincronizado!")

# 2. Update config.yaml
yaml_path = os.path.join(continue_dir, "config.yaml")
with open(yaml_path, "r", encoding="utf-8") as f:
    cy = yaml.safe_load(f)

if "models" not in cy:
    cy["models"] = []

# Remove older Z.AI models if any, then append standardized ones
cy["models"] = [m for m in cy["models"] if "Z.AI" not in (m.get("name") or "")]

yaml_models = [
    {
        "name": "⚡ Z.AI GLM-5.3-Flash (Ultra Speed)",
        "provider": "openai",
        "model": "glm-5.3-flash",
        "apiBase": "https://api.z.ai/api/paas/v4",
        "apiKey": key_1,
        "capabilities": ["tool_use"],
        "defaultCompletionOptions": {
            "maxTokens": 4096,
            "stream": True,
            "temperature": 0.2
        },
        "roles": ["chat", "edit", "apply", "summarize"]
    },
    {
        "name": "⚡ Z.AI GLM-4.5-Air",
        "provider": "openai",
        "model": "glm-4.5-air",
        "apiBase": "https://api.z.ai/api/paas/v4",
        "apiKey": key_2,
        "capabilities": ["tool_use"],
        "defaultCompletionOptions": {
            "maxTokens": 4096,
            "stream": True,
            "temperature": 0.2
        },
        "roles": ["chat", "edit", "apply", "summarize"]
    }
]

cy["models"].extend(yaml_models)

with open(yaml_path, "w", encoding="utf-8") as f:
    yaml.dump(cy, f, allow_unicode=True, sort_keys=False, indent=2)
print("[OK] ~/.continue/config.yaml autenticado com as 2 chaves Z.AI!")

# 3. Update config.json
json_path = os.path.join(continue_dir, "config.json")
with open(json_path, "r", encoding="utf-8") as f:
    cj = json.load(f)

if "models" not in cj:
    cj["models"] = []

cj["models"] = [m for m in cj["models"] if "Z.AI" not in (m.get("title") or "")]

json_models = [
    {
        "title": "⚡ Z.AI GLM-5.3-Flash (Ultra Speed)",
        "provider": "openai",
        "model": "glm-5.3-flash",
        "apiBase": "https://api.z.ai/api/paas/v4",
        "apiKey": key_1
    },
    {
        "title": "⚡ Z.AI GLM-4.5-Air",
        "provider": "openai",
        "model": "glm-4.5-air",
        "apiBase": "https://api.z.ai/api/paas/v4",
        "apiKey": key_2
    }
]

cj["models"].extend(json_models)

with open(json_path, "w", encoding="utf-8") as f:
    json.dump(cj, f, indent=2, ensure_ascii=False)
print("[OK] ~/.continue/config.json autenticado com as 2 chaves Z.AI!")
