#!/usr/bin/env python3
"""
Módulo de Busca & Atualização de Servidores OpenVPN Russos Gratuitos (VPN Gate / Academic Project)
"""
import base64
import json
import os
import sys
import urllib.request

CONFIG_DIR = "/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/config/vpn"
CONFIG_FILE = os.path.join(CONFIG_DIR, "russia_best.ovpn")
API_URL = "http://www.vpngate.net/api/iphone/"


def fetch_best_russian_server():
    print("[*] Conectando à base de telemetria pública da Universidade de Tsukuba...")
    req = urllib.request.Request(API_URL, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            lines = resp.read().decode("utf-8", errors="ignore").splitlines()
    except Exception as e:
        print(f"[-] Erro ao acessar a API: {e}")
        return False

    ru_servers = []
    for line in lines:
        if "Russian Federation" in line or ",RU," in line:
            parts = line.split(",")
            if len(parts) > 14:
                ip = parts[1]
                speed = int(parts[4]) / 1000000 if parts[4].isdigit() else 0
                ping = int(parts[3]) if parts[3].isdigit() else 999
                ovpn_b64 = parts[14]
                ru_servers.append((ip, speed, ping, ovpn_b64))

    if not ru_servers:
        print("[-] Nenhum servidor russo ativo encontrado no momento.")
        return False

    ru_servers.sort(key=lambda x: x[1], reverse=True)
    best = ru_servers[0]
    print(f"[✔] Encontrados {len(ru_servers)} nós russos ativos.")
    print(f"[✔] Servidor selecionado: {best[0]} | Velocidade: {best[1]:.2f} Mbps | Ping: {best[2]} ms")

    os.makedirs(CONFIG_DIR, exist_ok=True)
    ovpn_data = base64.b64decode(best[3]).decode("utf-8", errors="ignore")

    # Injetar parâmetros para melhor compatibilidade com Linux systemd-resolved
    ovpn_data += "\nscript-security 2\n"

    with open(CONFIG_FILE, "w", encoding="utf-8") as f:
        f.write(ovpn_data)

    print(f"[✔] Configuração salva com sucesso em: {CONFIG_FILE}")
    return True


if __name__ == "__main__":
    fetch_best_russian_server()

