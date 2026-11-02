#!/usr/bin/env python3
"""
Diagnostic and Keep-Alive tool for Smart TVs on the home Wi-Fi network.
Wakes up TVs, verifies connection status, and audits IP/DHCP stability.
"""

import socket
import subprocess
import urllib.request
import xml.etree.ElementTree as ET

WIFI_SSID = "RU_2G"
ROUTER_IP = "192.168.0.1"
ROKU_IP = "192.168.0.77"
ROKU_WIFI_MAC = "60:1d:9d:0e:ac:c8"
SAMSUNG_STATIC_IP = "192.168.0.75"
SAMSUNG_BT_MAC = "10:2B:41:33:0B:8B"


def send_wol(mac: str):
    """Send magic packet to prevent deep sleep network card shutoff."""
    try:
        clean_mac = mac.replace(":", "").replace("-", "")
        payload = b"\xff" * 6 + bytes.fromhex(clean_mac) * 16
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
            s.sendto(payload, ("192.168.0.255", 9))
            s.sendto(payload, ("255.255.255.255", 9))
        return True
    except Exception:
        return False


def audit_roku():
    print(f"[*] TV 1: Philco Roku TV ({ROKU_IP})")
    send_wol(ROKU_WIFI_MAC)
    url = f"http://{ROKU_IP}:8060/query/device-info"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "curl/8.5.0"})
        with urllib.request.urlopen(req, timeout=3) as r:
            root = ET.fromstring(r.read().decode())
            name = root.findtext("user-device-name") or root.findtext("friendly-device-name")
            power = root.findtext("power-mode")
            net_name = root.findtext("network-name")
            driver = root.findtext("wifi-driver")
            warm = root.findtext("supports-warm-standby")
            
            print(f"    - Modelo: {name}")
            print(f"    - Estado: {power}")
            print(f"    - Rede Wi-Fi Atual: {net_name}")
            print(f"    - Driver Wi-Fi: {driver}")
            print(f"    - Suporte a Warm Standby: {warm}")
            
            if net_name == "RU_5G":
                print("    ⚠️ ALERTA: Conectada em RU_5G! Conecte em RU_2G para evitar perda de senha ao ligar.")
            else:
                print("    ✅ Conectada em 2.4 GHz (Estável).")
    except Exception as e:
        print(f"    - Status: TV em suspensão profunda ou sem resposta no IP ({e})")


def audit_samsung():
    print(f"[*] TV 2: Samsung Smart TV [Will TV] ({SAMSUNG_BT_MAC})")
    try:
        out = subprocess.check_output(["bluetoothctl", "info", SAMSUNG_BT_MAC], stderr=subprocess.DEVNULL).decode()
        trusted = "yes" if "Trusted: yes" in out else "no"
        print(f"    - Confiança Bluetooth no PC: {trusted.upper()} {'✅' if trusted == 'yes' else '❌'}")
    except Exception:
        print("    - Bluetooth: Não consultado")
        
    # Check IP
    res = subprocess.run(["ping", "-c", "1", "-W", "1", SAMSUNG_STATIC_IP], stdout=subprocess.DEVNULL)
    if res.returncode == 0:
        print(f"    - IP Fixo ({SAMSUNG_STATIC_IP}): ONLINE ✅")
    else:
        print(f"    - IP Recomendado para Fixar: {SAMSUNG_STATIC_IP} (Resolve o bug de pedir senha no boot)")


def main():
    print("=" * 65)
    print(" 📡 AUDITORIA DE CONEXÃO AUTOMÁTICA DAS SMART TVS (WI-FI)")
    print("=" * 65)
    print(f" Rede Wi-Fi Recomendada para as TVs: {WIFI_SSID} (2.4 GHz Estável)")
    print(f" Roteador Gateway: {ROUTER_IP}")
    print("-" * 65)
    audit_roku()
    print("-" * 65)
    audit_samsung()
    print("=" * 65)


if __name__ == "__main__":
    main()
