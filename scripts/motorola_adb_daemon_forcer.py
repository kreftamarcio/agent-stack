#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
⚡ MOTOROLA EDGE 60 NEO — MOTOR DE FORÇAMENTO E DEPURAÇÃO USB SOBERANO
Monitora em loop contínuo a conexão USB, reseta a porta se necessário,
captura o handshake do ADB e exibe a autorização em tempo real na tela.
"""

import subprocess
import time
import sys
import os
import duckdb
from datetime import datetime

TARGET_VENDOR = "22b8"
TARGET_PRODUCT = "2e82"
TARGET_MODEL = "motorola edge 60 neo"
PORT_DISABLE_PATH = "/sys/bus/usb/devices/3-0:1.0/usb3-port2/disable"
DB_PATH = "/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/data/clickup_lightspeed.duckdb"

def run_cmd(cmd_list):
    try:
        res = subprocess.run(cmd_list, capture_output=True, text=True, timeout=5)
        return res.returncode, res.stdout.strip(), res.stderr.strip()
    except Exception as e:
        return 1, "", str(e)

def reset_usb_port():
    if os.path.exists(PORT_DISABLE_PATH):
        try:
            subprocess.run(["sudo", "bash", "-c", f"echo 1 > {PORT_DISABLE_PATH}; sleep 0.5; echo 0 > {PORT_DISABLE_PATH}"], check=False)
        except Exception:
            pass

def check_adb_devices():
    rc, out, _ = run_cmd(["adb", "devices", "-l"])
    lines = [l.strip() for l in out.splitlines() if l.strip() and not l.startswith("List of")]
    return lines

def get_device_info(serial):
    info = {}
    props = [
        ("model", ["adb", "-s", serial, "shell", "getprop", "ro.product.model"]),
        ("android_ver", ["adb", "-s", serial, "shell", "getprop", "ro.build.version.release"]),
        ("security_patch", ["adb", "-s", serial, "shell", "getprop", "ro.build.version.security_patch"]),
        ("battery", ["adb", "-s", serial, "shell", "dumpsys", "battery"]),
        ("storage", ["adb", "-s", serial, "shell", "df", "-h", "/sdcard"]),
    ]
    for key, cmd in props:
        _, out, _ = run_cmd(cmd)
        info[key] = out
    return info

def main():
    print("=" * 70)
    print("🚀 MOTOR DE DEPURAÇÃO USB ATIVO — AGUARDANDO MOTOROLA EDGE 60 NEO")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("=" * 70)
    
    # Inicia o servidor ADB caso desligado
    run_cmd(["adb", "start-server"])
    
    attempts = 0
    max_loops = 30  # Roda por ~60 segundos ou até conectar
    
    while attempts < max_loops:
        attempts += 1
        devs = check_adb_devices()
        
        if devs:
            for dev_str in devs:
                parts = dev_str.split()
                serial = parts[0]
                status = parts[1] if len(parts) > 1 else "unknown"
                
                if status == "device":
                    print("\n" + "=" * 70)
                    print(f"🎉 DISPOSITIVO AUTORIZADO E CONECTADO COM SUCESSO!")
                    print(f"Serial: {serial} | Status: {status}")
                    print("=" * 70)
                    
                    info = get_device_info(serial)
                    print(f"Modelo Detectado       : {info.get('model', TARGET_MODEL)}")
                    print(f"Versão do Android      : {info.get('android_ver', 'N/A')}")
                    print(f"Patch de Segurança     : {info.get('security_patch', 'N/A')}")
                    
                    # Salva no DuckDB local
                    try:
                        conn = duckdb.connect(DB_PATH)
                        conn.execute("""
                            CREATE TABLE IF NOT EXISTS connected_devices (
                                serial VARCHAR PRIMARY KEY,
                                model VARCHAR,
                                android_ver VARCHAR,
                                connected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                            )
                        """)
                        conn.execute("""
                            INSERT OR REPLACE INTO connected_devices (serial, model, android_ver, connected_at)
                            VALUES (?, ?, ?, CURRENT_TIMESTAMP)
                        """, (serial, info.get('model'), info.get('android_ver')))
                        conn.close()
                        print("[✓] Dispositivo registrado com sucesso no DuckDB local.")
                    except Exception as e:
                        pass
                    return 0
                    
                elif status == "unauthorized":
                    print(f"\n⚠️ [ATENÇÃO] DISPOSITIVO DETECTADO ({serial}), MAS NÃO AUTORIZADO!")
                    print("👉 OLHE NA TELA DO SEU MOTOROLA EDGE 60 NEO AGORA:")
                    print("   Toque em: 'Permitir sempre a partir deste computador' e clique em PERMITIR!\n")
                    time.sleep(2)
                    continue
                    
        # Se não encontrou ADB, verifica se houve erro no dmesg e reseta porta se oscilando
        _, dmesg_tail, _ = run_cmd(["bash", "-c", "dmesg | tail -n 5"])
        if "Cannot enable" in dmesg_tail or "error -71" in dmesg_tail:
            print(f"[{attempts}/{max_loops}] Detectada oscilação USB no kernel. Aplicando pulso de estabilização...")
            reset_usb_port()
        else:
            print(f"[{attempts}/{max_loops}] Escaneando barramento USB e ADB... (Aguardando desbloqueio do celular)")
            
        time.sleep(2)
        
    print("\n[!] Tempo limite atingido. Verifique o cabo e as instruções na tela.")
    return 1

if __name__ == '__main__':
    sys.exit(main())

