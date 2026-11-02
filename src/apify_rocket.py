#!/usr/bin/env python3
"""
🚀 Apify Rocket - Turbocharged Autonomous Scraper & IDE Accelerator
Built for Antigravity & VS Code with strict credit economy ($5.00/month guardrails).
"""

import os
import sys
import json
import argparse
import urllib.request
import urllib.error

TOKEN = os.environ.get("APIFY_API_TOKEN", "***REMOVED***")
BASE_URL = "https://api.apify.com/v2"

def get_headers():
    return {
        "Authorization": f"Bearer {TOKEN}",
        "Content-Type": "application/json",
        "User-Agent": "ApifyRocket/1.0"
    }

def check_balance():
    req = urllib.request.Request(f"{BASE_URL}/users/me", headers=get_headers())
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode("utf-8")).get("data", {})
            user = data.get("username", "dev")
            plan = data.get("plan", {})
            credits_total = plan.get("monthlyUsageCreditsUsd", 5)
            print(f"⚡ Apify Rocket - Usuário: {user}")
            print(f"💰 Plano: {plan.get('id')} (${credits_total}.00 USD mensais)")
            print(f"🔋 ACUs Disponíveis: {plan.get('maxMonthlyActorComputeUnits')} unidades")
            print("🛡️  Travas ativas: Memória máx 512MB | Timeout 60s | Limite de itens: 10")
    except Exception as e:
        print(f"Erro ao consultar saldo: {e}")

def search_actors(query: str, limit: int = 5):
    url = f"{BASE_URL}/store?search={urllib.parse.quote(query)}&limit={limit}"
    req = urllib.request.Request(url, headers=get_headers())
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode("utf-8")).get("data", {}).get("items", [])
            print(f"🔍 Top {len(data)} Actors encontrados no Apify Store para '{query}':\n")
            for item in data:
                actor_id = f"{item.get('username')}/{item.get('name')}"
                title = item.get("title", item.get("name"))
                pricing = item.get("pricingInfo", {}).get("pricingModel", "FREE")
                runs = item.get("stats", {}).get("totalRuns", 0)
                print(f"📦 {actor_id} [{pricing}]")
                print(f"   Título: {title}")
                print(f"   Execuções: {runs:,} | URL: https://apify.com/{actor_id}\n")
    except Exception as e:
        print(f"Erro ao buscar actors: {e}")

def run_web_fetch(target_url: str):
    """Executa o actor zero-cost apify/web-fetch"""
    print(f"🌐 Disparando Web Fetch ultra-rápido (Custo $0.00): {target_url}")
    run_url = f"{BASE_URL}/acts/apify~web-fetch/runs?waitForFinish=60&memory=512"
    payload = json.dumps({"url": target_url}).encode("utf-8")
    req = urllib.request.Request(run_url, data=payload, headers=get_headers(), method="POST")
    try:
        with urllib.request.urlopen(req, timeout=65) as resp:
            run_data = json.loads(resp.read().decode("utf-8")).get("data", {})
            dataset_id = run_data.get("defaultDatasetId")
            status = run_data.get("status")
            print(f"✅ Status da execução: {status} (Run ID: {run_data.get('id')})")
            if dataset_id:
                items_url = f"{BASE_URL}/datasets/{dataset_id}/items?format=json"
                req_items = urllib.request.Request(items_url, headers=get_headers())
                with urllib.request.urlopen(req_items) as items_resp:
                    items = json.loads(items_resp.read().decode("utf-8"))
                    print(f"📥 Dados extraídos com sucesso ({len(items)} registros).")
                    if items:
                        preview = str(items[0])[:300]
                        print(f"Preview: {preview}...\n")
    except Exception as e:
        print(f"Erro durante web fetch: {e}")

def run_actor_safe(actor_name: str, input_json: dict, max_items: int = 10, memory: int = 512):
    """Executa qualquer Actor com travas de orçamento anti-desperdício"""
    actor_id_clean = actor_name.replace("/", "~")
    print(f"🚀 Iniciando {actor_name} com travas de segurança...")
    print(f"   Memória travada: {memory}MB | Timeout: 60s | Máx Itens: {max_items}")
    
    # Injetar travas comuns no input
    input_payload = dict(input_json)
    if "maxItems" not in input_payload:
        input_payload["maxItems"] = max_items
    if "limit" not in input_payload:
        input_payload["limit"] = max_items
        
    run_url = f"{BASE_URL}/acts/{actor_id_clean}/runs?waitForFinish=60&memory={memory}&timeout=60"
    payload = json.dumps(input_payload).encode("utf-8")
    req = urllib.request.Request(run_url, data=payload, headers=get_headers(), method="POST")
    try:
        with urllib.request.urlopen(req, timeout=65) as resp:
            run = json.loads(resp.read().decode("utf-8")).get("data", {})
            dataset_id = run.get("defaultDatasetId")
            cost = run.get("usageTotalUsd", 0.0)
            print(f"✅ Execução concluída: {run.get('status')} | Custo: ${cost:.4f}")
            if dataset_id:
                items_url = f"{BASE_URL}/datasets/{dataset_id}/items?format=json&limit={max_items}"
                req_items = urllib.request.Request(items_url, headers=get_headers())
                with urllib.request.urlopen(req_items) as items_resp:
                    items = json.loads(items_resp.read().decode("utf-8"))
                    print(f"📦 Extraídos {len(items)} itens:")
                    for idx, it in enumerate(items[:3], 1):
                        print(f"   [{idx}] {json.dumps(it, ensure_ascii=False)[:120]}...")
    except Exception as e:
        print(f"Falha na execução: {e}")

def main():
    parser = argparse.ArgumentParser(description="Apify Rocket CLI")
    subparsers = parser.add_subparsers(dest="command")

    subparsers.add_parser("balance", help="Consulta créditos e cotas do plano")
    
    search_p = subparsers.add_parser("search", help="Busca Actors no Apify Store")
    search_p.add_argument("query", help="Termo de busca (ex: linkedin, github, cve, zillow)")
    
    fetch_p = subparsers.add_parser("fetch", help="Extrai conteúdo em alta velocidade ($0 custo)")
    fetch_p.add_argument("url", help="URL alvo")
    
    run_p = subparsers.add_parser("run", help="Executa um Actor com limites seguros")
    run_p.add_argument("actor", help="Nome do Actor (ex: apify/google-search-scraper)")
    run_p.add_argument("--json", default="{}", help="Input JSON")
    run_p.add_argument("--limit", type=int, default=10, help="Limite de itens (default: 10)")
    run_p.add_argument("--memory", type=int, default=512, help="Memória em MB (default: 512)")

    args = parser.parse_args()

    if args.command == "balance" or not args.command:
        check_balance()
    elif args.command == "search":
        search_actors(args.query)
    elif args.command == "fetch":
        run_web_fetch(args.url)
    elif args.command == "run":
        try:
            inp = json.loads(args.json)
        except Exception:
            inp = {}
        run_actor_safe(args.actor, inp, max_items=args.limit, memory=args.memory)

if __name__ == "__main__":
    main()

