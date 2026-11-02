#!/usr/bin/env python3
"""
⚡ Model Context Protocol (MCP) Server for ClickUp Brain AI
Provides direct MCP tools:
- brain_ask_claude_opus
- brain_ask_gpt
- brain_search
Communicates via standard JSON-RPC 2.0 over stdio.
"""

import json
import os
import sys
import time
from typing import Any, Dict, List, Optional
import requests

CLICKUP_API_KEY = os.getenv("CLICKUP_API_KEY", "")
WORKSPACE_ID = "90182843468"
ASK_AI_CHANNEL_ID = "2kzn1z2c-2378"
CLICKUP_MCP_URL = "https://mcp.clickup.com/mcp"
CLICKUP_BRAIN_BOT_ID = "-4"

HEADERS = {
    "Authorization": f"Bearer {CLICKUP_API_KEY}",
    "x-workspace-id": WORKSPACE_ID,
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream"
}

def call_upstream_mcp(tool: str, args: Dict[str, Any]) -> Dict[str, Any]:
    payload = {
        "jsonrpc": "2.0",
        "id": int(time.time() * 1000) % 1000000,
        "method": "tools/call",
        "params": {"name": tool, "arguments": args}
    }
    r = requests.post(CLICKUP_MCP_URL, headers=HEADERS, json=payload, timeout=35.0)
    r.raise_for_status()
    data = r.json()
    return data.get("result", {}).get("structuredContent", {})

def query_brain(prompt: str, mode: str = "opus") -> str:
    system_instruction = (
        "Atue estritamente no modo Claude Opus (Deep Cognitive Architecture e raciocínio em primeiros princípios)."
        if mode == "opus"
        else "Atue estritamente no modo GPT-4o Enterprise (Alta densidade técnica e código direto sem preâmbulos)."
    )
    full_content = f"[{system_instruction}]\n\n{prompt}"
    
    send_res = call_upstream_mcp("clickup_send_chat_message", {
        "channel_id": ASK_AI_CHANNEL_ID,
        "content": full_content,
        "workspace_id": WORKSPACE_ID
    })
    
    message_id = send_res.get("message_id")
    if not message_id:
        return f"Erro ao enviar prompt para o Brain AI: {send_res}"
        
    start = time.time()
    while time.time() - start < 45.0:
        time.sleep(1.5)
        try:
            replies_res = call_upstream_mcp("clickup_get_chat_message_replies", {
                "message_id": message_id,
                "workspace_id": WORKSPACE_ID
            })
            for reply in replies_res.get("replies", []):
                if str(reply.get("user_id")) == CLICKUP_BRAIN_BOT_ID:
                    return reply.get("content", "")
        except Exception as e:
            pass
            
    return "Erro: ClickUp Brain AI não respondeu dentro do limite de 45 segundos."

def brain_search(query: str, asset_types: Optional[List[str]] = None) -> str:
    filters = {}
    if asset_types:
        filters["asset_types"] = asset_types
    search_args = {
        "keywords": query,
        "workspace_id": WORKSPACE_ID,
        "count": 10
    }
    if filters:
        search_args["filters"] = filters
        
    res = call_upstream_mcp("clickup_search", search_args)
    results = res.get("results", [])
    if not results:
        return f"Nenhum resultado encontrado para: '{query}'"
        
    summary = [f"Resultados da busca no workspace ({len(results)} itens):"]
    for item in results:
        summary.append(f"- [{item.get('type', 'item').upper()}] {item.get('name', 'Sem título')}: {item.get('url', '')}")
        snippet = item.get("contentSnippet") or item.get("descriptionSnippet")
        if snippet:
            summary.append(f"  Trecho: {snippet.strip()[:200]}")
    return "\n".join(summary)

TOOLS = [
    {
        "name": "brain_ask_claude_opus",
        "description": "Consulta o ClickUp Brain AI operando em modo Claude Opus para raciocínio profundo, arquitetura de sistemas e soluções de alta complexidade.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {
                    "type": "string",
                    "description": "Pergunta técnica ou código a ser analisado pelo Claude Opus no Brain AI."
                }
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "brain_ask_gpt",
        "description": "Consulta o ClickUp Brain AI operando em modo GPT-4o Enterprise para síntese rápida, código conciso e análise de dados.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {
                    "type": "string",
                    "description": "Pergunta técnica ou instrução a ser processada pelo GPT no Brain AI."
                }
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "brain_search_workspace",
        "description": "Busca semântica no workspace do ClickUp (tarefas, docs, discussões, anexos e chats) via Brain AI.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "Palavras-chave ou texto a pesquisar no workspace."
                },
                "asset_types": {
                    "type": "array",
                    "items": {"type": "string", "enum": ["task", "doc", "whiteboard", "dashboard", "attachment", "chat"]},
                    "description": "Filtrar por tipos específicos de recurso."
                }
            },
            "required": ["query"]
        }
    }
]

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
            res = {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {
                    "protocolVersion": "2024-11-05",
                    "capabilities": {"tools": {}},
                    "serverInfo": {
                        "name": "clickup-brain-mcp",
                        "version": "1.0.0"
                    }
                }
            }
            sys.stdout.write(json.dumps(res) + "\n")
            sys.stdout.flush()
        elif method == "notifications/initialized":
            continue
        elif method == "tools/list":
            res = {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {"tools": TOOLS}
            }
            sys.stdout.write(json.dumps(res) + "\n")
            sys.stdout.flush()
        elif method == "tools/call":
            params = req.get("params", {})
            name = params.get("name")
            arguments = params.get("arguments", {})
            
            try:
                if name == "brain_ask_claude_opus":
                    output = query_brain(arguments.get("prompt", ""), mode="opus")
                elif name == "brain_ask_gpt":
                    output = query_brain(arguments.get("prompt", ""), mode="gpt")
                elif name == "brain_search_workspace":
                    output = brain_search(arguments.get("query", ""), arguments.get("asset_types"))
                else:
                    output = f"Tool desconhecida: {name}"
                    
                res = {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "result": {
                        "content": [{"type": "text", "text": output}]
                    }
                }
            except Exception as e:
                res = {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "error": {"code": -32000, "message": str(e)}
                }
                
            sys.stdout.write(json.dumps(res) + "\n")
            sys.stdout.flush()
        else:
            if req_id is not None:
                res = {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "error": {"code": -32601, "message": f"Method {method} not found"}
                }
                sys.stdout.write(json.dumps(res) + "\n")
                sys.stdout.flush()

if __name__ == "__main__":
    main()

