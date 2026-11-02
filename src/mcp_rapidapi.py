#!/usr/bin/env python3
"""
⚡ Model Context Protocol (MCP) Server for RapidAPI Universal Hub
Direct access to RapidAPI endpoints powered by authenticated account:
- rapidapi_call (Universal gateway for any RapidAPI host/path)
- rapidapi_jsearch_jobs (Real-time job search on LinkedIn/Indeed/Glassdoor)
- rapidapi_jsearch_details (Full job description & application links)
- rapidapi_jsearch_salary (Market compensation benchmarks)
Communicates via standard JSON-RPC 2.0 over stdio.
"""

import sys
import json
import urllib.request
import urllib.parse
from typing import Any, Dict, Optional

RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY", "")

def execute_rapidapi_request(
    host: str,
    path: str,
    method: str = "GET",
    params: Optional[Dict[str, Any]] = None,
    body: Optional[Dict[str, Any]] = None,
    timeout: float = 25.0
) -> Dict[str, Any]:
    url = f"https://{host.strip()}{path.strip()}"
    if params:
        clean_params = {k: v for k, v in params.items() if v is not None}
        if clean_params:
            url += f"?{urllib.parse.urlencode(clean_params)}"

    headers = {
        "X-RapidAPI-Key": RAPIDAPI_KEY,
        "X-RapidAPI-Host": host.strip(),
        "User-Agent": "Antigravity-RapidAPI-MCP/2.0",
        "Accept": "application/json"
    }

    data = None
    if body and method.upper() in ["POST", "PUT", "PATCH"]:
        data = json.dumps(body).encode("utf-8")
        headers["Content-Type"] = "application/json"

    req = urllib.request.Request(url, data=data, headers=headers, method=method.upper())
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        content = resp.read().decode("utf-8")
        try:
            return json.loads(content)
        except Exception:
            return {"raw_response": content}

def search_jobs(
    query: str,
    num_pages: int = 1,
    date_posted: str = "3days",
    country: str = "us",
    cursor: Optional[str] = None
) -> str:
    params = {
        "query": query,
        "num_pages": num_pages,
        "date_posted": date_posted,
        "country": country
    }
    if cursor:
        params["cursor"] = cursor

    try:
        data = execute_rapidapi_request("jsearch.p.rapidapi.com", "/search-v2", params=params)
        jobs_data = data.get("data", {})
        jobs = jobs_data.get("jobs", []) if isinstance(jobs_data, dict) else data.get("data", [])
        next_cursor = jobs_data.get("cursor") if isinstance(jobs_data, dict) else data.get("cursor")

        if not jobs:
            return f"Nenhuma vaga encontrada para '{query}' (Filtro: {date_posted})."

        lines = [f"=== JSearch RapidAPI ({len(jobs)} vagas encontradas) ==="]
        for i, j in enumerate(jobs):
            title = j.get("job_title", "N/A")
            emp = j.get("employer_name", "N/A")
            loc = j.get("job_city") or "Remoto"
            country_code = j.get("job_country") or "US"
            is_rem = j.get("job_is_remote", False)
            types = ", ".join(j.get("job_employment_types") or [])
            sal = j.get("job_salary_string") or (f"{j.get('job_min_salary')} - {j.get('job_max_salary')}" if j.get("job_min_salary") else "A combinar")
            posted = j.get("job_posted_at", "Recente")
            link = j.get("job_apply_link", "")
            jid = j.get("job_id", "")
            desc = (j.get("job_description") or "").replace("\n", " ").strip()[:200]

            lines.append(f"\n[{i+1}] {title} | {emp}")
            lines.append(f"    ID: {jid}")
            lines.append(f"    Local: {loc}, {country_code} | Remoto: {is_rem} | Contrato: {types}")
            lines.append(f"    Salário: {sal} | Postado: {posted}")
            lines.append(f"    Link: {link}")
            lines.append(f"    Resumo: {desc}...")

        if next_cursor:
            lines.append(f"\n[Próximo Cursor]: {next_cursor}")

        return "\n".join(lines)
    except Exception as e:
        return f"Erro na consulta JSearch: {e}"

def job_details(job_id: str) -> str:
    try:
        data = execute_rapidapi_request("jsearch.p.rapidapi.com", "/job-details", params={"job_id": job_id})
        jobs = data.get("data", [])
        if not jobs:
            return f"Nenhum detalhe retornado para o ID: {job_id}"
        return json.dumps(jobs[0], indent=2, ensure_ascii=False)
    except Exception as e:
        return f"Erro ao obter detalhes do job {job_id}: {e}"

def estimated_salary(job_title: str, location: str = "United States") -> str:
    try:
        data = execute_rapidapi_request("jsearch.p.rapidapi.com", "/estimated-salary", params={"job_title": job_title, "location": location})
        return json.dumps(data.get("data", data), indent=2, ensure_ascii=False)
    except Exception as e:
        return f"Erro ao estimar salário: {e}"

def universal_call(host: str, path: str, method: str = "GET", params: Optional[Dict[str, Any]] = None, body: Optional[Dict[str, Any]] = None) -> str:
    try:
        res = execute_rapidapi_request(host=host, path=path, method=method, params=params, body=body)
        return json.dumps(res, indent=2, ensure_ascii=False)
    except Exception as e:
        return f"Erro na chamada Universal RapidAPI ({host}{path}): {e}"

TOOLS = [
    {
        "name": "rapidapi_jsearch_jobs",
        "description": "Busca vagas de tecnologia em tempo real com filtros por termos, remoto e data.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Termo de busca (ex: 'Prompt Engineer' remote)"},
                "num_pages": {"type": "integer", "default": 1, "description": "Páginas (1 a 10)"},
                "date_posted": {"type": "string", "enum": ["all", "today", "3days", "week", "month"], "default": "3days"},
                "country": {"type": "string", "default": "us"},
                "cursor": {"type": "string", "description": "Cursor de paginação"}
            },
            "required": ["query"]
        }
    },
    {
        "name": "rapidapi_jsearch_details",
        "description": "Obtém os detalhes completos e opções de candidatura de um Job ID.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "job_id": {"type": "string", "description": "ID exclusivo da vaga"}
            },
            "required": ["job_id"]
        }
    },
    {
        "name": "rapidapi_jsearch_salary",
        "description": "Consulta faixa salarial média para cargos de tecnologia.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "job_title": {"type": "string", "description": "Cargo (ex: 'Prompt Engineer')"},
                "location": {"type": "string", "default": "United States"}
            },
            "required": ["job_title"]
        }
    },
    {
        "name": "rapidapi_universal_call",
        "description": "Executa qualquer requisição autenticada para qualquer host e endpoint da sua conta RapidAPI.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "host": {"type": "string", "description": "RapidAPI host (ex: 'jsearch.p.rapidapi.com', 'open-weather13.p.rapidapi.com')"},
                "path": {"type": "string", "description": "Endpoint path (ex: '/search-v2', '/weather')"},
                "method": {"type": "string", "enum": ["GET", "POST", "PUT", "DELETE"], "default": "GET"},
                "params": {"type": "object", "description": "Query parameters opcionais"},
                "body": {"type": "object", "description": "JSON body para requisições POST/PUT"}
            },
            "required": ["host", "path"]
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
                    "serverInfo": {"name": "rapidapi-universal-mcp", "version": "2.0.0"}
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
            args = params.get("arguments", {})

            try:
                if name == "rapidapi_jsearch_jobs":
                    output = search_jobs(
                        query=args.get("query", ""),
                        num_pages=args.get("num_pages", 1),
                        date_posted=args.get("date_posted", "3days"),
                        country=args.get("country", "us"),
                        cursor=args.get("cursor")
                    )
                elif name == "rapidapi_jsearch_details":
                    output = job_details(args.get("job_id", ""))
                elif name == "rapidapi_jsearch_salary":
                    output = estimated_salary(args.get("job_title", ""), args.get("location", "United States"))
                elif name == "rapidapi_universal_call":
                    output = universal_call(
                        host=args.get("host", ""),
                        path=args.get("path", ""),
                        method=args.get("method", "GET"),
                        params=args.get("params"),
                        body=args.get("body")
                    )
                else:
                    output = f"Tool desconhecida: {name}"

                res = {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "result": {"content": [{"type": "text", "text": output}]}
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
