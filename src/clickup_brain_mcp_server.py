#!/usr/bin/env python3
"""
⚡ CLICKUP BRAIN SOBERANO MCP SERVER (Stdio Protocol 2026)
Conecta Continue.dev, Antigravity e agentes ao ClickUp Brain AI via Model Context Protocol.
"""

import os
import sys
import json
import urllib.request
import urllib.error
import time

PROXY_URL = "http://127.0.0.1:8123/v1/chat/completions"

TOOLS = [
    # --- CLAUDE SUITE (BRAIN AI) ---
    {
        "name": "brain_ask_opus",
        "description": "Consulta o modelo Claude 3 Opus via ClickUp Brain para raciocínio profundo em primeiros princípios e arquitetura formal de sistemas.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "A pergunta ou instrução arquitetural complexa."}
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "brain_ask_sonnet",
        "description": "Consulta o modelo Claude 3.5 Sonnet via ClickUp Brain para geração de código de alta densidade, tipagem estrita e refatoração SOTA.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Instrução técnica de programação."}
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "brain_ask_haiku",
        "description": "Consulta o modelo Claude 3.5 Haiku via ClickUp Brain para respostas ultrarrápidas e micro-ajustes.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Prompt conciso."}
            },
            "required": ["prompt"]
        }
    },
    # --- GPT SUITE (BRAIN AI) ---
    {
        "name": "brain_ask_gpt_4o",
        "description": "Consulta o modelo GPT-4o Enterprise via ClickUp Brain para análise lógica pesada, compliance e alta precisão computacional.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Instrução técnica ou analítica."}
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "brain_ask_gpt_mini",
        "description": "Consulta o modelo GPT-4o Mini via ClickUp Brain para síntese ágil e resumos de dados.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Prompt para síntese rápida."}
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "brain_ask_gpt_turbo",
        "description": "Consulta o modelo GPT-4 Turbo via ClickUp Brain para raciocínio algorítmico rigoroso.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Prompt para GPT-4 Turbo."}
            },
            "required": ["prompt"]
        }
    },
    # --- GEMINI SUITE (BRAIN AI) ---
    {
        "name": "brain_ask_gemini_pro",
        "description": "Consulta o modelo Google Gemini 1.5 Pro via ClickUp Brain com janela de contexto estendida de 2M tokens.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Prompt para análise multimodal ou contexto longo."}
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "brain_ask_gemini_flash",
        "description": "Consulta o modelo Google Gemini 1.5 Flash via ClickUp Brain para respostas em streaming veloz.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Prompt para execução ágil."}
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "brain_ask_gemini_3_flash",
        "description": "Consulta o modelo Google Gemini 3 Flash Preview via ClickUp Brain (Arquitetura TPU DeepMind de ultra-velocidade).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Prompt de alta performance para o Gemini 3 Flash."}
            },
            "required": ["prompt"]
        }
    },
    # --- SPECIALIZED ENGINES ---
    {
        "name": "brain_ask_coder",
        "description": "Consulta o Staff Coder & Systems Architect do ClickUp Brain (TDD, Python 3.12+, FastAPI, Rust, concorrência).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Desafio de engenharia de software ou refatoração."}
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "brain_workspace_search",
        "description": "Pesquisa semântica em tarefas, documentos, discussões e contexto corporativo do ClickUp Workspace.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Termo de busca ou pergunta sobre projetos/tarefas."}
            },
            "required": ["query"]
        }
    },
    {
        "name": "brain_query_universal",
        "description": "Consulta genérica com seleção explícita de modelo do ClickUp Brain (Claude Opus/Sonnet/Haiku, GPT-4o/Mini/Turbo, Gemini Pro/Flash/3 Flash, Coder, Workspace, SOTA).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Prompt para o modelo"},
                "model": {
                    "type": "string",
                    "enum": [
                        "clickup-brain-opus", "clickup-brain-sonnet", "clickup-brain-haiku",
                        "clickup-brain-gpt-4o", "clickup-brain-gpt-4o-mini", "clickup-brain-gpt-4-turbo",
                        "clickup-brain-gemini-1-5-pro", "clickup-brain-gemini-1-5-flash", "clickup-brain-gemini-3-flash",
                        "clickup-brain-coder", "clickup-brain-workspace", "clickup-brain-sota"
                    ],
                    "default": "clickup-brain-sota"
                }
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "cloudflare_ask_deepseek_r1",
        "description": "Consulta o modelo DeepSeek R1 Distill Qwen 32B via Cloudflare Workers AI (Zero Custo, 10k Neurons/dia, raciocínio avançado).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Prompt ou problema complexo de raciocínio lógico/matemático/algorítmico."}
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "cloudflare_ask_llama33_70b",
        "description": "Consulta o modelo Meta Llama 3.3 70B Fast via Cloudflare Workers AI (Zero Custo, ultra-rápido, síntese e código).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Prompt ou instrução técnica."}
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "cloudflare_r2_list_objects",
        "description": "Lista arquivos e datasets armazenados no bucket Cloudflare R2 soberano (sovereign-hub-files).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prefix": {"type": "string", "description": "Prefixo de pasta/arquivo (opcional)", "default": ""}
            }
        }
    }
]

def query_proxy(model: str, prompt: str) -> str:
    payload = json.dumps({
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
        "stream": False
    }).encode("utf-8")
    
    req = urllib.request.Request(
        PROXY_URL,
        data=payload,
        headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data.get("choices", [{}])[0].get("message", {}).get("content", "")
    except Exception as e:
        return f"Erro ao consultar ClickUp Brain Proxy (Porta 8123): {e}"

def query_cloudflare_ai(model_alias: str, prompt: str) -> str:
    """Invoca Cloudflare Workers AI diretamente com credenciais do ambiente (.env)."""
    cf_account = os.getenv("CLOUDFLARE_ACCOUNT_ID", "")
    cf_token = os.getenv("CLOUDFLARE_API_TOKEN", "")
    
    model_name = "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b" if model_alias == "deepseek-r1" else "@cf/meta/llama-3.3-70b-instruct-fp8-fast"
    url = f"https://api.cloudflare.com/client/v4/accounts/{cf_account}/ai/run/{model_name}"
    
    headers = {
        "Authorization": f"Bearer {cf_token}",
        "Content-Type": "application/json",
        "User-Agent": "ClickUpBrainMCP/1.0"
    }
    
    payload = json.dumps({"messages": [{"role": "user", "content": prompt}]}).encode("utf-8")
    req = urllib.request.Request(url, data=payload, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=35) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            res = data.get("result", {})
            return res.get("response") or res.get("choices", [{}])[0].get("message", {}).get("content", str(res))
    except Exception as e:
        return f"Erro ao comunicar com Cloudflare Workers AI: {e}"

def query_cloudflare_r2(prefix: str = "") -> str:
    """Lista objetos no bucket Cloudflare R2 soberano."""
    try:
        import sys, os
        sys.path.insert(0, os.path.dirname(__file__))
        from r2_storage import list_objects
        objects = list_objects("sovereign-hub-files", prefix=prefix)
        return json.dumps({"bucket": "sovereign-hub-files", "prefix": prefix, "total": len(objects), "objects": objects}, indent=2, ensure_ascii=False)
    except Exception as e:
        return f"Erro ao consultar Cloudflare R2: {e}"

def handle_rpc(msg: dict) -> dict | None:
    method = msg.get("method")
    req_id = msg.get("id")

    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": "2024-11-05",
                "capabilities": {
                    "tools": {"listChanged": False}
                },
                "serverInfo": {
                    "name": "clickup-brain-ai-mcp",
                    "version": "1.0.0"
                }
            }
        }
    elif method == "notifications/initialized":
        return None
    elif method == "tools/list":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "tools": TOOLS
            }
        }
    elif method == "tools/call":
        params = msg.get("params", {})
        tool_name = params.get("name")
        args = params.get("arguments", {})

        model = "clickup-brain-sota"
        prompt = args.get("prompt", "")

        if tool_name == "brain_ask_opus":
            ans = query_proxy("clickup-brain-opus", prompt)
        elif tool_name == "brain_ask_sonnet":
            ans = query_proxy("clickup-brain-sonnet", prompt)
        elif tool_name == "brain_ask_coder":
            ans = query_proxy("clickup-brain-coder", prompt)
        elif tool_name == "brain_workspace_search":
            ans = query_proxy("clickup-brain-workspace", args.get("query", prompt))
        elif tool_name == "brain_query_universal":
            ans = query_proxy(args.get("model", "clickup-brain-sota"), prompt)
        elif tool_name == "cloudflare_ask_deepseek_r1":
            ans = query_cloudflare_ai("deepseek-r1", prompt)
        elif tool_name == "cloudflare_ask_llama33_70b":
            ans = query_cloudflare_ai("llama3.3", prompt)
        elif tool_name == "cloudflare_r2_list_objects":
            ans = query_cloudflare_r2(args.get("prefix", ""))
        else:
            ans = query_proxy("clickup-brain-sota", prompt)

        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "content": [
                    {"type": "text", "text": ans}
                ]
            }
        }
    elif method == "ping":
        return {"jsonrpc": "2.0", "id": req_id, "result": {}}
    else:
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "error": {"code": -32601, "message": f"Método não encontrado: {method}"}
        }

def main():
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
            res = handle_rpc(req)
            if res is not None:
                sys.stdout.write(json.dumps(res) + "\n")
                sys.stdout.flush()
        except Exception as e:
            err_res = {
                "jsonrpc": "2.0",
                "id": None,
                "error": {"code": -32700, "message": f"Erro de parsing JSON-RPC: {e}"}
            }
            sys.stdout.write(json.dumps(err_res) + "\n")
            sys.stdout.flush()

if __name__ == "__main__":
    main()
