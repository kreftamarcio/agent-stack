#!/usr/bin/env python3
"""
⚡ Cloudflare Sovereign Suite MCP Server (Antigravity & IDE Edition 2026)
Conecta o Antigravity IDE, Continue.dev e agentes aos serviços soberanos da Cloudflare:
- Workers AI: DeepSeek R1 Distill Qwen 32B (Raciocínio profundo $0.00)
- Workers AI: Meta Llama 3.3 70B Instruct Fast ($0.00)
- R2 Object Storage: S3-Compatible Storage (Upload, Download, List)
- Cloudflare Tunnel (cloudflared): Status e telemetria do edge PoP fln01 (Florianópolis)
"""

import sys
import os
import json
import urllib.request
import urllib.error
import subprocess
from typing import Dict, Any, List

ACCOUNT_ID = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "58b6fc72dfa3a2056aa772f81e31f871")
API_TOKEN = os.environ.get("CLOUDFLARE_API_TOKEN", os.getenv("CLOUDFLARE_API_TOKEN", ""))

# R2 S3 Credentials
R2_ACCESS_KEY = os.environ.get("CLOUDFLARE_R2_ACCESS_KEY_ID", os.getenv("CLOUDFLARE_R2_ACCESS_KEY_ID", ""))
R2_SECRET_KEY = os.environ.get("CLOUDFLARE_R2_SECRET_ACCESS_KEY", os.getenv("CLOUDFLARE_R2_SECRET_ACCESS_KEY", ""))
R2_BUCKET = "sovereign-hub-files"

AI_BASE_URL = f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/ai/run"

TOOLS = [
    {
        "name": "cloudflare_r2_ide_backup",
        "description": "Faz backup compacto das configuracoes e extensoes do VS Code e Antigravity no Cloudflare R2.",
        "inputSchema": {
            "type": "object",
            "properties": {}
        }
    },
    {
        "name": "cloudflare_r2_ide_offload",
        "description": "Compacta com Zstd e descarrega um repositorio ou pasta pesada para o Cloudflare R2.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Caminho do diretorio local."},
                "delete_local": {"type": "boolean", "description": "Se verdadeiro, remove a pasta local apos upload seguro.", "default": False}
            },
            "required": ["path"]
        }
    },
    {
        "name": "cloudflare_r2_clean_cache",
        "description": "Limpa caches mortos do Electron, VS Code e Antigravity para restaurar velocidade maxima de I/O e RAM.",
        "inputSchema": {
            "type": "object",
            "properties": {}
        }
    },
    {
        "name": "cloudflare_deepseek_r1",
        "description": "Executa raciocínio profundo passo a passo com DeepSeek R1 Distill Qwen 32B via Cloudflare Workers AI (Zero Custo, 10k Neurons/dia).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Problema matemático, lógico, arquitetural ou algorítmico complexo."}
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "cloudflare_llama33_70b",
        "description": "Gera código, síntese ou resposta ultra-rápida com Meta Llama 3.3 70B Instruct Fast via Cloudflare Workers AI.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Instrução técnica ou prompt."},
                "system_prompt": {"type": "string", "description": "Instrução de sistema opcional.", "default": "You are a Staff Engineer. Answer with high density."}
            },
            "required": ["prompt"]
        }
    },
    {
        "name": "cloudflare_r2_list",
        "description": "Lista objetos e arquivos armazenados no bucket Cloudflare R2 soberano (sovereign-hub-files).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "prefix": {"type": "string", "description": "Filtro de prefixo (opcional).", "default": ""}
            }
        }
    },
    {
        "name": "cloudflare_r2_upload",
        "description": "Faz upload de um arquivo local para o Cloudflare R2 object storage.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "local_path": {"type": "string", "description": "Caminho absoluto do arquivo local."},
                "remote_key": {"type": "string", "description": "Caminho/chave de destino no bucket R2."}
            },
            "required": ["local_path", "remote_key"]
        }
    },
    {
        "name": "cloudflare_tunnel_status",
        "description": "Verifica a saúde e telemetria do túnel cloudflared conectando o Edge PoP de Florianópolis (fln01).",
        "inputSchema": {
            "type": "object",
            "properties": {}
        }
    }
]

def ask_workers_ai(model: str, prompt: str, system: str = None) -> str:
    messages = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})

    headers = {
        "Authorization": f"Bearer {API_TOKEN}",
        "Content-Type": "application/json",
        "User-Agent": "AntigravityMCP/1.0"
    }

    url = f"{AI_BASE_URL}/{model}"
    payload = json.dumps({"messages": messages}).encode("utf-8")
    req = urllib.request.Request(url, data=payload, headers=headers, method="POST")

    try:
        with urllib.request.urlopen(req, timeout=40) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            result = data.get("result", {})
            return result.get("response") or result.get("choices", [{}])[0].get("message", {}).get("content", str(result))
    except Exception as e:
        return f"Erro Cloudflare Workers AI ({model}): {e}"

def handle_r2_list(prefix: str = "") -> str:
    try:
        sys.path.insert(0, os.path.dirname(__file__))
        from r2_storage import list_objects
        objs = list_objects(R2_BUCKET, prefix=prefix)
        return json.dumps({"bucket": R2_BUCKET, "count": len(objs), "objects": objs}, indent=2, ensure_ascii=False)
    except Exception as e:
        return f"Erro R2 List: {e}"

def handle_r2_upload(local_path: str, remote_key: str) -> str:
    try:
        sys.path.insert(0, os.path.dirname(__file__))
        from r2_storage import upload_file
        res = upload_file(local_path, R2_BUCKET, remote_key)
        return json.dumps(res, indent=2, ensure_ascii=False)
    except Exception as e:
        return f"Erro R2 Upload: {e}"


def handle_r2_ide_backup() -> str:
    try:
        from r2_ide_turbo import backup_ide_configs
        res = backup_ide_configs()
        return json.dumps(res, indent=2, ensure_ascii=False)
    except Exception as e:
        return f"Erro R2 IDE Backup: {e}"

def handle_r2_ide_offload(path: str, delete_local: bool = False) -> str:
    try:
        from r2_ide_turbo import offload_directory
        res = offload_directory(path, remove_local=delete_local)
        return json.dumps(res, indent=2, ensure_ascii=False)
    except Exception as e:
        return f"Erro R2 IDE Offload: {e}"

def handle_r2_clean_cache() -> str:
    try:
        from r2_ide_turbo import clean_ide_caches
        res = clean_ide_caches()
        return json.dumps(res, indent=2, ensure_ascii=False)
    except Exception as e:
        return f"Erro R2 Clean Cache: {e}"

def handle_tunnel_status() -> str:
    try:
        cmd = ["systemctl", "status", "cloudflared.service", "--no-pager", "-n", "10"]
        out = subprocess.check_output(cmd, stderr=subprocess.STDOUT, text=True)
        return out
    except Exception as e:
        return f"Erro verificando túnel: {e}"

def handle_rpc(msg: Dict[str, Any]) -> Dict[str, Any] | None:
    method = msg.get("method")
    req_id = msg.get("id")

    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": "2024-11-05",
                "capabilities": {"tools": {"listChanged": False}},
                "serverInfo": {"name": "cloudflare-mcp-server", "version": "1.0.0"}
            }
        }
    elif method == "notifications/initialized":
        return None
    elif method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}
    elif method == "tools/call":
        params = msg.get("params", {})
        tool_name = params.get("name")
        args = params.get("arguments", {})

        if tool_name == "cloudflare_deepseek_r1":
            ans = ask_workers_ai("@cf/deepseek-ai/deepseek-r1-distill-qwen-32b", args.get("prompt", ""))
        elif tool_name == "cloudflare_llama33_70b":
            ans = ask_workers_ai("@cf/meta/llama-3.3-70b-instruct-fp8-fast", args.get("prompt", ""), args.get("system_prompt"))
        elif tool_name == "cloudflare_r2_list":
            ans = handle_r2_list(args.get("prefix", ""))
        elif tool_name == "cloudflare_r2_upload":
            ans = handle_r2_upload(args.get("local_path", ""), args.get("remote_key", ""))
        elif tool_name == "cloudflare_tunnel_status":
            ans = handle_tunnel_status()
        else:
            ans = f"Ferramenta desconhecida: {tool_name}"

        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {"content": [{"type": "text", "text": ans}]}
        }
    elif method == "ping":
        return {"jsonrpc": "2.0", "id": req_id, "result": {}}
    else:
        return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Método não encontrado: {method}"}}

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
            err = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": str(e)}}
            sys.stdout.write(json.dumps(err) + "\n")
            sys.stdout.flush()

if __name__ == "__main__":
    main()

