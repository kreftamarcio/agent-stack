"""
SYNC & AUTHENTICATION PROTOCOL PARA CONTINUE.DEV & IDES
======================================================
Hub: 05_meu_hub_privado/ai-engineer-skills-hub
Sincroniza credenciais ativas, modelos ultrarrápidos e MCPs em:
  - ~/.continue/config.json
  - ~/.continue/config.yaml
  - ~/.continue/.env
"""

from __future__ import annotations

import contextlib
import json
import os
from pathlib import Path

import yaml
from dotenv import dotenv_values

HUB_DIR = Path("/home/doido/05_meu_hub_privado/ai-engineer-skills-hub")
CONTINUE_DIR = Path("/home/doido/.continue")

def sync_continue_configuration():
    env = dotenv_values(HUB_DIR / ".env")
    
    gemini_key = env.get("GEMINI_API_KEY") or env.get("GOOGLE_API_KEY") or ""
    groq_k1 = env.get("GROQ_API_KEY") or ""
    groq_k2 = env.get("GROQ_API_KEY_2") or groq_k1
    groq_k3 = env.get("GROQ_API_KEY_3") or groq_k1
    
    context7_key = env.get("CONTEXT7_API_KEY") or ""
    firecrawl_key = env.get("FIRECRAWL_API_KEY") or ""
    tavily_key = env.get("TAVILY_API_KEY") or ""
    clickup_key = env.get("CLICKUP_API_KEY") or ""
    linear_key = env.get("LINEAR_API_KEY") or ""
    hostinger_token = env.get("HOSTINGER_API_TOKEN") or ""

    CONTINUE_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Atualizar ~/.continue/.env
    continue_env_path = CONTINUE_DIR / ".env"
    env_lines = []
    for k in sorted(env.keys()):
        val = env[k]
        if val is not None:
            clean = str(val).replace('"', '\\"')
            env_lines.append(f'{k}="{clean}"')
    continue_env_path.write_text("\n".join(env_lines) + "\n", encoding="utf-8")
    with contextlib.suppress(Exception):
        os.chmod(continue_env_path, 0o600)

    # 2. Configuração JSON do Continue.dev
    config_data = {
        "name": "Tri-Engine Sovereign Suite (Antigravity & VS Code Turbo Edition 2026)",
        "version": "1.0.0",
        "schema": "v1",
        "models": [
            {
                "name": "⚡ Google Gemini 3 Flash Preview (DeepMind TPU)",
                "provider": "gemini",
                "model": "gemini-3-flash-preview",
                "apiKey": gemini_key,
                "roles": ["chat", "edit", "apply", "summarize"],
                "defaultCompletionOptions": {
                    "contextLength": 1048576,
                    "maxTokens": 8192,
                    "temperature": 0.2
                },
                "capabilities": ["tool_use", "image_input"]
            },
            {
                "name": "⚡ Groq Qwen 3.8 27B (Turbo LPU 200+ tok/s)",
                "provider": "openai",
                "model": "qwen/qwen3.8-27b",
                "apiBase": "https://api.groq.com/openai/v1",
                "apiKey": groq_k1,
                "roles": ["chat", "edit", "apply"],
                "defaultCompletionOptions": {
                    "maxTokens": 2048,
                    "temperature": 0.2,
                    "stream": True
                },
                "capabilities": ["tool_use"]
            },
            {
                "name": "⚡ Groq GPT-OSS 120B (Heavy Reasoning LPU)",
                "provider": "openai",
                "model": "openai/gpt-oss-120b",
                "apiBase": "https://api.groq.com/openai/v1",
                "apiKey": groq_k2,
                "roles": ["chat", "edit", "apply", "summarize"],
                "defaultCompletionOptions": {
                    "maxTokens": 4096,
                    "temperature": 0.2,
                    "stream": True
                }
            },
            {
                "name": "🚀 Groq Instant Tab-Autocomplete (Qwen 3.8 / 20B)",
                "provider": "openai",
                "model": "qwen/qwen3.8-27b",
                "apiBase": "https://api.groq.com/openai/v1",
                "apiKey": groq_k3,
                "roles": ["autocomplete"],
                "defaultCompletionOptions": {
                    "maxTokens": 64,
                    "temperature": 0.1,
                    "stream": True
                }
            }
        ],
        "tabAutocompleteModel": {
            "title": "Groq LPU Instant FIM",
            "provider": "openai",
            "model": "qwen/qwen3.8-27b",
            "apiBase": "https://api.groq.com/openai/v1",
            "apiKey": groq_k3
        },
        "embeddingsProvider": {
            "provider": "gemini",
            "model": "gemini-embedding-001",
            "apiKey": gemini_key
        },
        "context": [
            {"provider": "codebase"},
            {"provider": "diff"},
            {"provider": "open"},
            {"provider": "terminal"},
            {"provider": "problems"},
            {"provider": "docs"},
            {"provider": "folder"}
        ],
        "mcpServers": [
            {
                "name": "context7",
                "type": "streamable-http",
                "url": "https://mcp.context7.com/mcp",
                "requestOptions": {
                    "headers": {
                        "Authorization": f"Bearer {context7_key}",
                        "Accept": "application/json, text/event-stream"
                    }
                }
            },
            {
                "name": "firecrawl",
                "type": "streamable-http",
                "url": "https://mcp.firecrawl.dev/mcp",
                "requestOptions": {
                    "headers": {
                        "Authorization": f"Bearer {firecrawl_key}",
                        "Accept": "application/json, text/event-stream"
                    }
                }
            },
            {
                "name": "tavily",
                "type": "streamable-http",
                "url": "https://mcp.tavily.com/mcp",
                "requestOptions": {
                    "headers": {
                        "Authorization": f"Bearer {tavily_key}",
                        "Accept": "application/json, text/event-stream"
                    }
                }
            },
            {
                "name": "clickup",
                "type": "streamable-http",
                "url": "https://mcp.clickup.com/mcp",
                "requestOptions": {
                    "headers": {
                        "Authorization": clickup_key,
                        "Accept": "application/json, text/event-stream"
                    }
                }
            },
            {
                "name": "linear",
                "type": "streamable-http",
                "url": "https://mcp.linear.app/mcp",
                "requestOptions": {
                    "headers": {
                        "Authorization": f"Bearer {linear_key}",
                        "Accept": "application/json, text/event-stream"
                    }
                }
            },
            {
                "name": "hostinger",
                "type": "stdio",
                "command": "/home/doido/.npm-global/bin/hostinger-hosting-mcp",
                "args": [],
                "env": {
                    "HOSTINGER_API_TOKEN": hostinger_token,
                    "PATH": "/home/doido/.local/bin:/usr/bin:/bin"
                }
            }
        ],
        "customCommands": [
            {
                "name": "sorcerer",
                "description": "Ativa métodos de alta performance do Bruxo da IA (Radix, MLA, Rust, Fused Ops)",
                "prompt": "Você é o Bruxo Soberano da IA.\nUtilize as bibliotecas locais do Hub (sorcerer_core, extreme_stealth_crawl, gemini_tank_core, tri_engine_router).\nEscreva código em Python 3.12+ com padrão de ultra-performance (RadixAttention, DeepSeek MLA, Arrow Zero-Copy e Anti-Alucinação Tri-Fatorial).\nInput: {{{ input }}}"
            },
            {
                "name": "scrape",
                "description": "Raspagem web profunda via Lexbor C-Speed, Firecrawl e Tavily",
                "prompt": "Utilize o extreme_stealth_crawl ou MCPs de raspagem para extrair dados limpos sem bloqueio.\nInput: {{{ input }}}"
            },
            {
                "name": "audit",
                "description": "Auditoria de segurança, concorrência e integridade de código",
                "prompt": "Execute auditoria formal do código: 1. Segurança; 2. Concorrência e bloqueios de I/O; 3. Conformidade Pydantic v2; 4. Refatoração cirúrgica.\nInput: {{{ input }}}"
            }
        ]
    }

    # Salvar config.json
    config_json_path = CONTINUE_DIR / "config.json"
    config_json_path.write_text(json.dumps(config_data, indent=2, ensure_ascii=False), encoding="utf-8")
    with contextlib.suppress(Exception):
        os.chmod(config_json_path, 0o600)

    # Salvar config.yaml
    config_yaml_path = CONTINUE_DIR / "config.yaml"
    config_yaml_path.write_text(yaml.dump(config_data, sort_keys=False, allow_unicode=True), encoding="utf-8")
    with contextlib.suppress(Exception):
        os.chmod(config_yaml_path, 0o600)

    print(f"✅ Continue.dev autenticado com sucesso em {config_json_path} e {config_yaml_path}!")


if __name__ == "__main__":
    sync_continue_configuration()
