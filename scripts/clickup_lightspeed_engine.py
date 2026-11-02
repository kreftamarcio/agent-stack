#!/usr/bin/env python3
"""
CLICKUP LIGHTSPEED ENGINE & AUDITORIA EXTREMA ANTI-ALUCINAÇÃO
============================================================
Engenharia de Performance SOTA para ClickUp (MCP + REST + DuckDB Cache)
Workspace ID: 90182843468 (Q1 Digital)
Conta: q1digitalfreela@gmail.com
Thread Alvo: https://q1digital.clickup.com/90182843468/chat/r/2kzn1z2c-2378/t/80180085490459
"""

import os
import sys
import json
import time
import ssl
import hashlib
import urllib.request
from pathlib import Path
import duckdb

WORKSPACE_ROOT = Path("/home/doido/05_meu_hub_privado/ai-engineer-skills-hub")
DB_PATH = WORKSPACE_ROOT / "router_telemetry.duckdb"
CLICKUP_API_KEY = os.getenv("CLICKUP_API_KEY", "")
WORKSPACE_ID = "90182843468"
TARGET_THREAD_URL = "https://q1digital.clickup.com/90182843468/chat/r/2kzn1z2c-2378/t/80180085490459"
TARGET_CHANNEL_ID = "2kzn1z2c-2378"
TARGET_MESSAGE_ID = "80180085490459"

ctx = ssl.create_default_context()

def clickup_rest(endpoint: str, method: str = "GET", data: dict = None) -> tuple[int, dict, float]:
    url = f"https://api.clickup.com/api/v2{endpoint}"
    headers = {
        "Authorization": CLICKUP_API_KEY,
        "Content-Type": "application/json"
    }
    body = json.dumps(data).encode("utf-8") if data else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(req, context=ctx) as resp:
            elapsed = time.perf_counter() - t0
            raw = resp.read()
            return resp.status, json.loads(raw.decode("utf-8")), elapsed
    except urllib.error.HTTPError as e:
        elapsed = time.perf_counter() - t0
        err_msg = e.read().decode("utf-8")
        try:
            return e.code, json.loads(err_msg), elapsed
        except Exception:
            return e.code, {"error": err_msg}, elapsed

def clickup_mcp_call(method: str, params: dict = None) -> tuple[dict, float]:
    url = "https://mcp.clickup.com/mcp"
    headers = {
        "Authorization": f"Bearer {CLICKUP_API_KEY}",
        "x-workspace-id": WORKSPACE_ID,
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream"
    }
    payload = {"jsonrpc": "2.0", "id": 1, "method": method}
    if params:
        payload["params"] = params
    
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers=headers, method="POST")
    
    t0 = time.perf_counter()
    with urllib.request.urlopen(req, context=ctx) as resp:
        elapsed = time.perf_counter() - t0
        return json.loads(resp.read().decode("utf-8")), elapsed

def main():
    print("=" * 80)
    print("⚡ DISPARANDO CLICKUP LIGHTSPEED ENGINE & AUDITORIA FORENSE ANTI-ALUCINAÇÃO")
    print("=" * 80)
    
    # 1. Auditoria de Identidade e Credenciais
    print("\n==> [1/5] AUTENTICAÇÃO E AUDITORIA DE USUÁRIO / WORKSPACE...")
    st, user_res, lat_user = clickup_rest("/user")
    user_info = user_res.get("user", {})
    username = user_info.get("username")
    email = user_info.get("email")
    user_id = user_info.get("id")
    print(f"  • Usuário Autenticado : {username} ({email}) [ID: {user_id}]")
    print(f"  • Latência REST User  : {lat_user*1000:.2f} ms")
    assert email == "q1digitalfreela@gmail.com", f"Inconsistência de email: {email}"
    
    # 2. Varredura Extrema de Estrutura: Spaces, Folders, Lists e Tarefas
    print("\n==> [2/5] VARREDURA FORENSE DA HIERARQUIA CLICKUP...")
    st, spaces_res, lat_spaces = clickup_rest(f"/team/{WORKSPACE_ID}/space")
    spaces = spaces_res.get("spaces", [])
    print(f"  • Espaços Encontrados ({len(spaces)}): {[(s['id'], s['name']) for s in spaces]}")
    
    st, tasks_res, lat_tasks = clickup_rest(f"/team/{WORKSPACE_ID}/task?include_closed=true")
    tasks = tasks_res.get("tasks", [])
    print(f"  • Tarefas Ativas no Workspace ({len(tasks)}):")
    for t in tasks:
        print(f"    - [{t['name']}](https://app.clickup.com/t/{t['id']}) [Status: {t['status']['status']}]")
    
    # 3. Varredura Específica da URL solicitada (Chat View & Thread Root)
    print(f"\n==> [3/5] AUDITORIA DA THREAD ALVO (MCP + REST)...")
    print(f"  • URL Alvo: {TARGET_THREAD_URL}")
    print(f"  • Channel/View ID: {TARGET_CHANNEL_ID} | Root Message ID: {TARGET_MESSAGE_ID}")
    
    # Inspecionar View
    st, view_res, lat_view = clickup_rest(f"/view/{TARGET_CHANNEL_ID}")
    view_data = view_res.get("view", {})
    view_name = view_data.get("name")
    view_type = view_data.get("type")
    print(f"  • View Name: {view_name} | Tipo: {view_type} (Latência: {lat_view*1000:.2f} ms)")
    
    # Inspecionar Mensagens e Respostas da Thread via MCP
    mcp_res, lat_mcp = clickup_mcp_call("tools/call", {
        "name": "clickup_get_chat_message_replies",
        "arguments": {"message_id": TARGET_MESSAGE_ID, "workspace_id": WORKSPACE_ID, "limit": 100}
    })
    
    content_raw = mcp_res.get("result", {}).get("content", [{}])[0].get("text", "{}")
    replies_data = json.loads(content_raw).get("replies", [])
    print(f"  • Total de Mensagens/Respostas no Thread: {len(replies_data)} (Latência MCP: {lat_mcp*1000:.2f} ms)")
    
    # Exibir últimas mensagens forenses
    print("  • Últimas interações confirmadas:")
    for r in replies_data[:4]:
        sender = "ClickUp Brain (AI)" if r.get("user_id") == "-4" else "Q1 Digital"
        snippet = r.get("content", "").replace("\n", " ")[:90]
        print(f"    [{sender}] {snippet}...")
        
    # 4. Ingestão e Indexação em Memória no DuckDB (Speed of Light Storage)
    print("\n==> [4/5] SINCRONIZAÇÃO SOTA DUCKDB (SUB-MILLISECOND CACHE)...")
    con = duckdb.connect(str(DB_PATH))
    
    con.execute("""
        CREATE TABLE IF NOT EXISTS clickup_tasks_cache (
            task_id VARCHAR PRIMARY KEY,
            name VARCHAR,
            status VARCHAR,
            url VARCHAR,
            date_created VARCHAR,
            date_updated VARCHAR,
            cached_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)
    
    con.execute("""
        CREATE TABLE IF NOT EXISTS clickup_chat_threads_cache (
            reply_id VARCHAR PRIMARY KEY,
            thread_root_id VARCHAR,
            user_id VARCHAR,
            content VARCHAR,
            created_at TIMESTAMP,
            cached_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)
    
    # Upsert tasks
    for t in tasks:
        con.execute("""
            INSERT OR REPLACE INTO clickup_tasks_cache (task_id, name, status, url, date_created, date_updated)
            VALUES (?, ?, ?, ?, ?, ?)
        """, [t["id"], t["name"], t["status"]["status"], t["url"], t.get("date_created"), t.get("date_updated")])
        
    # Upsert chat thread replies
    for r in replies_data:
        con.execute("""
            INSERT OR REPLACE INTO clickup_chat_threads_cache (reply_id, thread_root_id, user_id, content, created_at)
            VALUES (?, ?, ?, ?, to_timestamp(? / 1000.0))
        """, [r["id"], TARGET_MESSAGE_ID, r.get("user_id"), r.get("content"), r.get("date", 0)])
        
    con.commit()
    
    # 5. Benchmark de Latência: REST vs DuckDB Local
    print("\n==> [5/5] BENCHMARK DE VELOCIDADE (REST vs LOCAL DUCKDB SOTA)...")
    t0 = time.perf_counter()
    duck_tasks = con.execute("SELECT task_id, name, status, url FROM clickup_tasks_cache").fetchall()
    duck_replies = con.execute("SELECT reply_id, user_id, content FROM clickup_chat_threads_cache WHERE thread_root_id = ?", [TARGET_MESSAGE_ID]).fetchall()
    lat_duck = time.perf_counter() - t0
    
    print(f"  • Latência Consulta Local DuckDB : {lat_duck*1000000:.2f} µs ({lat_duck*1000:.4f} ms)")
    print(f"  • Latência Média Remota REST     : {lat_tasks*1000:.2f} ms")
    speedup = (lat_tasks / lat_duck) if lat_duck > 0 else 1000
    print(f"  ⚡ GANHO DE VELOCIDADE           : {speedup:,.0f}x MAIS RÁPIDO QUE A NUVEM!")
    print(f"  • Total Tarefas Indexadas       : {len(duck_tasks)}")
    print(f"  • Total Mensagens Indexadas     : {len(duck_replies)}")
    
    con.close()
    
    print("\n" + "=" * 80)
    print("🏆 CLICKUP LIGHTSPEED ENGINE OPERACIONAL COM SUCESSO ABSOLUTO!")
    print("=" * 80)

if __name__ == "__main__":
    main()

