#!/usr/bin/env python3
"""
⚡ Model Context Protocol (MCP) Server for JSearch / RapidAPI
Provides real-time job scraping and market intelligence:
- jsearch_search_jobs
- jsearch_job_details
- jsearch_estimated_salary
Communicates via standard JSON-RPC 2.0 over stdio.
"""

import sys
import json
import urllib.request
import urllib.parse
from typing import Any, Dict, Optional

RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY", "")
RAPIDAPI_HOST = "jsearch.p.rapidapi.com"

def make_request(path: str, params: Dict[str, Any]) -> Dict[str, Any]:
    query_str = urllib.parse.urlencode({k: v for k, v in params.items() if v is not None})
    url = f"https://{RAPIDAPI_HOST}{path}?{query_str}"
    req = urllib.request.Request(url, headers={
        "X-RapidAPI-Key": RAPIDAPI_KEY,
        "X-RapidAPI-Host": RAPIDAPI_HOST,
        "User-Agent": "Antigravity-MCP/1.0"
    })
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))

def search_jobs(
    query: str,
    num_pages: int = 1,
    date_posted: str = "3days",
    remote_jobs_only: bool = True,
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
        data = make_request("/search-v2", params)
        jobs_data = data.get("data", {})
        jobs = jobs_data.get("jobs", []) if isinstance(jobs_data, dict) else data.get("data", [])
        next_cursor = jobs_data.get("cursor") if isinstance(jobs_data, dict) else data.get("cursor")
        
        if not jobs:
            return f"Nenhuma vaga encontrada para a busca: '{query}' (Filtro: {date_posted})."
            
        output = [f"=== JSearch Results ({len(jobs)} vagas encontradas) ==="]
        for i, j in enumerate(jobs):
            title = j.get("job_title", "N/A")
            emp = j.get("employer_name", "N/A")
            city = j.get("job_city") or "Remoto"
            country_code = j.get("job_country") or "US"
            is_remote = j.get("job_is_remote", False)
            types = ", ".join(j.get("job_employment_types") or [])
            sal = j.get("job_salary_string") or (f"{j.get('job_min_salary')} - {j.get('job_max_salary')}" if j.get("job_min_salary") else "Não informado")
            posted = j.get("job_posted_at", "Recente")
            apply_link = j.get("job_apply_link", "")
            jid = j.get("job_id", "")
            desc = (j.get("job_description") or "").replace("\n", " ").strip()[:220]
            
            output.append(f"\n[{i+1}] {title} @ {emp}")
            output.append(f"    ID: {jid}")
            output.append(f"    Local: {city}, {country_code} | Remoto: {is_remote} | Contrato: {types}")
            output.append(f"    Salário: {sal} | Postado: {posted}")
            output.append(f"    Link direto: {apply_link}")
            output.append(f"    Resumo: {desc}...")
            
        if next_cursor:
            output.append(f"\n[Cursor para próxima página]: {next_cursor}")
            
        return "\n".join(output)
    except Exception as e:
        return f"Erro ao consultar JSearch API: {e}"

def job_details(job_id: str) -> str:
    try:
        data = make_request("/job-details", {"job_id": job_id})
        jobs = data.get("data", [])
        if not jobs:
            return f"Detalhes não encontrados para o Job ID: {job_id}"
        j = jobs[0]
        return json.dumps(j, indent=2, ensure_ascii=False)
    except Exception as e:
        return f"Erro ao buscar detalhes do Job ID {job_id}: {e}"

def estimated_salary(job_title: str, location: str = "United States") -> str:
    try:
        data = make_request("/estimated-salary", {"job_title": job_title, "location": location})
        return json.dumps(data.get("data", data), indent=2, ensure_ascii=False)
    except Exception as e:
        return f"Erro ao buscar estimativa salarial: {e}"

TOOLS = [
    {
        "name": "jsearch_search_jobs",
        "description": "Busca vagas de emprego em tempo real (LinkedIn, Indeed, Glassdoor, etc.) via JSearch RapidAPI com filtros por termo, remoto, data e país.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "Termo de busca. Ex: 'Prompt Engineer' remote, 'Context Engineer', 'Python AI'."
                },
                "num_pages": {
                    "type": "integer",
                    "default": 1,
                    "description": "Número de páginas (1 a 10)."
                },
                "date_posted": {
                    "type": "string",
                    "enum": ["all", "today", "3days", "week", "month"],
                    "default": "3days",
                    "description": "Filtro de tempo de publicação."
                },
                "country": {
                    "type": "string",
                    "default": "us",
                    "description": "Código do país (ex: 'us', 'br', 'gb')."
                },
                "cursor": {
                    "type": "string",
                    "description": "Cursor opcional para paginação profunda."
                }
            },
            "required": ["query"]
        }
    },
    {
        "name": "jsearch_job_details",
        "description": "Obtém a descrição técnica completa, requisitos específicos e links de aplicação diretos de um Job ID.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "job_id": {
                    "type": "string",
                    "description": "ID exclusivo da vaga retornado pelo jsearch_search_jobs."
                }
            },
            "required": ["job_id"]
        }
    },
    {
        "name": "jsearch_estimated_salary",
        "description": "Consulta estimativas salariais de mercado para um cargo de tecnologia.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "job_title": {
                    "type": "string",
                    "description": "Título do cargo (ex: 'Prompt Engineer', 'Principal AI Engineer')."
                },
                "location": {
                    "type": "string",
                    "default": "United States",
                    "description": "Localização de referência."
                }
            },
            "required": ["job_title"]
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
                        "name": "jsearch-mcp",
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
            args = params.get("arguments", {})

            try:
                if name == "jsearch_search_jobs":
                    output = search_jobs(
                        query=args.get("query", ""),
                        num_pages=args.get("num_pages", 1),
                        date_posted=args.get("date_posted", "3days"),
                        country=args.get("country", "us"),
                        cursor=args.get("cursor")
                    )
                elif name == "jsearch_job_details":
                    output = job_details(args.get("job_id", ""))
                elif name == "jsearch_estimated_salary":
                    output = estimated_salary(args.get("job_title", ""), args.get("location", "United States"))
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
