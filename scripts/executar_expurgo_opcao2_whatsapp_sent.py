#!/usr/bin/env python3
"""
Expurgo da Opção 2: Poda de 1.3 GB de arquivos enviados no WhatsApp (WhatsApp Sent)
Motorola Edge 60 Neo via ADB.
"""

import subprocess
import duckdb
import os
import sys

ADB_TARGET = "192.168.0.71:37387"
DB_PATH = "data/clickup_lightspeed.duckdb"

def run_adb(cmd: str) -> str:
    full_cmd = f"adb -s {ADB_TARGET} shell \"{cmd}\""
    return subprocess.check_output(full_cmd, shell=True, text=True, errors="replace").strip()

def main():
    print("=" * 80)
    print("🗑️ EXECUTANDO EXPURGO DA OPÇÃO 2: WHATSAPP SENT (MOTOROLA EDGE 60 NEO)")
    print("=" * 80)

    # 1. Checar pastas Sent
    sent_dirs = [
        "/sdcard/Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Documents/Sent",
        "/sdcard/Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Images/Sent",
        "/sdcard/Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Video/Sent",
        "/sdcard/Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Audio/Sent",
        "/sdcard/Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Animated Gifs/Sent"
    ]

    total_files = 0
    dirs_scanned = 0

    for d in sent_dirs:
        try:
            count = run_adb(f"find '{d}' -type f ! -name '.nomedia' 2>/dev/null | wc -l")
            c = int(count) if count.isdigit() else 0
            size = run_adb(f"du -sh '{d}' 2>/dev/null | cut -f1")
            print(f"  • {os.path.basename(os.path.dirname(d))}/Sent: {c} arquivos ({size})")
            total_files += c
            dirs_scanned += 1
        except Exception as e:
            print(f"  • Erro ao inspecionar {d}: {e}")

    print(f"\n📊 Total de arquivos enviados a expurgar: {total_files}")

    # 2. Executa a deleção preservando as pastas
    deleted_count = 0
    for d in sent_dirs:
        try:
            run_adb(f"find '{d}' -type f ! -name '.nomedia' -delete 2>/dev/null")
        except Exception as e:
            print(f"  Erro ao expurgar {d}: {e}")

    # 3. Validar se esvaziou
    print("\n🔍 Validando pastas após expurgo:")
    remaining_files = 0
    for d in sent_dirs:
        count = run_adb(f"find '{d}' -type f ! -name '.nomedia' 2>/dev/null | wc -l")
        c = int(count) if count.isdigit() else 0
        size = run_adb(f"du -sh '{d}' 2>/dev/null | cut -f1")
        print(f"  • {os.path.basename(os.path.dirname(d))}/Sent: {c} arquivos ({size})")
        remaining_files += c

    df_after = run_adb("df -h /sdcard | tail -n 1")
    print(f"\n💾 Armazenamento /sdcard atual: {df_after}")

    # 4. Registra no DuckDB
    try:
        conn = duckdb.connect(DB_PATH)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS mobile_whatsapp_sent_purges (
                device VARCHAR,
                purged_files INT,
                storage_state VARCHAR,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.execute("""
            INSERT INTO mobile_whatsapp_sent_purges (device, purged_files, storage_state)
            VALUES (?, ?, ?)
        """, (ADB_TARGET, total_files - remaining_files, df_after))
        conn.close()
        print("✓ Telemetria persistida com sucesso no DuckDB!")
    except Exception as e:
        print(f"Aviso DuckDB: {e}")

    print("=" * 80)
    print(f"✅ EXPURGO CONCLUÍDO COM SUCESSO! {total_files - remaining_files} ARQUIVOS REMOVIDOS.")
    print("=" * 80)

if __name__ == "__main__":
    main()

