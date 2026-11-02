#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
⚡ CLICKUP BRAIN COPILOT BRIDGE (Antigravity & ClickUp Brain Duo-Agent)
Permite ao Antigravity IDE, agentes autônomos e ao desenvolvedor conversarem
em tempo real com a IA do ClickUp Brain (User -4) via MCP Hosted Server.
"""

import sys
import os
import json
import time
import urllib.request
import urllib.error
import argparse
import duckdb

WORKSPACE_ID = '90182843468'
CHANNEL_ID = '2kzn1z2c-2378'
TOKEN = os.getenv("CLICKUP_API_KEY", "")
MCP_ENDPOINT = 'https://mcp.clickup.com/mcp'
DB_PATH = '/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/data/clickup_lightspeed.duckdb'

def call_mcp(tool_name: str, arguments: dict):
    req = urllib.request.Request(
        MCP_ENDPOINT,
        data=json.dumps({
            'jsonrpc': '2.0',
            'id': 1,
            'method': 'tools/call',
            'params': {
                'name': tool_name,
                'arguments': arguments
            }
        }).encode('utf-8'),
        headers={
            'Authorization': f'Bearer {TOKEN}',
            'Content-Type': 'application/json',
            'Accept': 'application/json, text/event-stream'
        }
    )
    with urllib.request.urlopen(req) as resp:
        data = resp.read().decode('utf-8')
        lines = [line[6:] for line in data.splitlines() if line.startswith('data: ')]
        if lines:
            return json.loads(lines[0])
        return json.loads(data)

def ask_clickup_brain(prompt: str, timeout: int = 25, verbose: bool = False) -> str:
    """Envia um prompt para o canal ASK_AI e aguarda a resposta da IA do Brain (User -4)."""
    if verbose:
        print(f"[*] Enviando prompt ao ClickUp Brain (Canal: {CHANNEL_ID})...")
        
    send_args = {
        'channel_id': CHANNEL_ID,
        'workspace_id': WORKSPACE_ID,
        'content': prompt
    }
    
    send_res = call_mcp('clickup_send_chat_message', send_args)
    if 'result' not in send_res or send_res.get('result', {}).get('isError'):
        err = send_res.get('result', {}).get('content', [{}])[0].get('text', str(send_res))
        raise RuntimeError(f"Erro ao enviar mensagem para ClickUp Brain: {err}")
        
    content_raw = send_res['result']['content'][0]['text']
    parsed_msg = json.loads(content_raw)
    msg_id = parsed_msg.get('message_id')
    if not msg_id:
        raise RuntimeError(f"Não foi possível obter message_id da mensagem enviada: {content_raw}")
        
    if verbose:
        print(f"[✓] Mensagem despachada com ID: {msg_id}. Aguardando resposta do Brain AI (User -4)...")
        
    start_time = time.time()
    while time.time() - start_time < timeout:
        time.sleep(1.5)
        reply_res = call_mcp('clickup_get_chat_message_replies', {
            'message_id': msg_id,
            'workspace_id': WORKSPACE_ID,
            'limit': 10
        })
        
        if 'result' in reply_res and not reply_res['result'].get('isError'):
            txt = reply_res['result']['content'][0]['text']
            data = json.loads(txt)
            replies = data.get('replies', [])
            for rep in replies:
                # O bot do ClickUp Brain possui user_id "-4" ou nome de sistema
                if str(rep.get('user_id')) == '-4':
                    brain_reply = rep.get('content', '')
                    # Salvar em DuckDB local para cache instantâneo
                    salvar_cache_duckdb(msg_id, prompt, brain_reply)
                    return brain_reply
                    
    # Se timeout esgotar
    return f"[Aviso] ClickUp Brain processou o prompt (Msg ID: {msg_id}), mas a resposta na thread não foi capturada em {timeout}s."

def salvar_cache_duckdb(msg_id: str, prompt: str, reply: str):
    try:
        os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
        conn = duckdb.connect(DB_PATH)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS clickup_brain_dialogues (
                message_id VARCHAR PRIMARY KEY,
                prompt VARCHAR,
                brain_reply VARCHAR,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.execute("""
            INSERT OR REPLACE INTO clickup_brain_dialogues (message_id, prompt, brain_reply, timestamp)
            VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        """, (msg_id, prompt, reply))
        conn.close()
    except Exception as e:
        pass

def main():
    parser = argparse.ArgumentParser(description="Ponte de Comunicação Antigravity <-> ClickUp Brain AI")
    parser.add_argument("prompt", nargs="+", help="Texto da pergunta ou comando para a IA do Brain")
    parser.add_argument("--timeout", type=int, default=25, help="Tempo máximo de espera em segundos")
    parser.add_argument("--verbose", "-v", action="store_true", help="Modo verboso com telemetria")
    args = parser.parse_args()
    
    full_prompt = " ".join(args.prompt)
    try:
        resposta = ask_clickup_brain(full_prompt, timeout=args.timeout, verbose=args.verbose)
        print(resposta)
    except Exception as e:
        print(f"[Erro Bridge]: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    main()

