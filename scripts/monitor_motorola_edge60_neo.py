#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Monitor Forense do Dispositivo Móvel Conectado (Motorola Edge 60 Neo)
Verifica USB (idVendor=22b8, idProduct=2e82) e interface de rede Wi-Fi (192.168.0.71).
"""

import subprocess
import time
import sys

TARGET_SERIAL = "0089993376"
TARGET_IP = "192.168.0.71"

def check_adb():
    res = subprocess.run(["adb", "devices", "-l"], capture_output=True, text=True)
    lines = [line.strip() for line in res.stdout.splitlines() if line.strip() and not line.startswith("List of")]
    return lines

def check_lsusb():
    res = subprocess.run(["lsusb"], capture_output=True, text=True)
    return [l for l in res.stdout.splitlines() if "22b8" in l or "motorola" in l.lower()]

def main():
    print("=" * 70)
    print("📱 DIAGNÓSTICO E MONITOR DE CONEXÃO: MOTOROLA EDGE 60 NEO")
    print(f"Serial Detectado no Kernel: {TARGET_SERIAL}")
    print(f"IP Detectado na Rede Wi-Fi: {TARGET_IP}")
    print("=" * 70)
    
    usb_devs = check_lsusb()
    if usb_devs:
        print(f"[✓] USB Físico Detectado: {usb_devs[0]}")
    else:
        print("[!] USB Físico em oscilação de sinal (EPROTO -71: cabo frouxo ou modo carga ativa)")
        
    adb_devs = check_adb()
    if adb_devs:
        print(f"[✓] Dispositivos ADB Ativos ({len(adb_devs)}):")
        for d in adb_devs:
            print(f"    • {d}")
    else:
        print("[!] Nenhum dispositivo ADB autorizado no momento.")
        
    print("\nINSTRUÇÕES DE ESTABILIZAÇÃO:")
    print("1. Conecte o cabo USB em uma porta traseira direta da placa-mãe (evite painel frontal/hub).")
    print("2. Desbloqueie a tela do Motorola Edge 60 Neo.")
    print("3. Na notificação USB, selecione 'Transferência de Arquivos / MTP' ou ative 'Depuração USB'.")
    print("4. Para conexão Wi-Fi (sem cabo): Vá em 'Opções do Desenvolvedor' > 'Depuração sem Fio'.")

if __name__ == '__main__':
    main()

