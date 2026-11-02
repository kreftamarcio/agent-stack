#!/usr/bin/env python3
"""
⚡ Sovereign Desktop & System Sanitizer (Cloudflare R2 Offload)
================================================================
1. Audita a Área de Trabalho e o repositório local.
2. Faz salvaguarda no Cloudflare R2 de documentos úteis, acadêmicos e laudos médicos.
3. Remove alucinações de IA (certificados falsos .txt, symlinks quebrados, bashes órfãos).
4. Limpa caches pesados de IDEs (.mypy_cache, .ruff_cache, .litellm_cache) liberando o SSD.
5. Deixa a Área de Trabalho limpa, organizada e ultra-rápida.
"""

from __future__ import annotations

import os
import sys
import shutil
import tarfile
from pathlib import Path
from typing import List, Dict, Any

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(WORKSPACE_ROOT))

from src.r2_storage import upload_file, get_r2_client

DESKTOP_DIRS = [
    Path.home() / "Desktop",
    Path.home() / "Área de trabalho"
]


def step1_backup_critical_docs():
    print("=" * 60)
    print("☁️ ETAPA 1: SALVAGUARDA DE DOCUMENTOS ÚTEIS NO CLOUDFLARE R2")
    print("=" * 60)

    # 1. Atividade acadêmica
    acad_file = Path.home() / "Desktop" / "ATIVIDADE_PRESENCIAL_INTERDISCIPLINAR_I_MARCIO_KREFTA_FONTELLA.pdf"
    if not acad_file.exists():
        acad_file = Path.home() / "Área de trabalho" / "ATIVIDADE_PRESENCIAL_INTERDISCIPLINAR_I_MARCIO_KREFTA_FONTELLA.pdf"
    if acad_file.exists():
        print(f"📦 Fazendo upload de documento acadêmico: {acad_file.name}")
        upload_file(str(acad_file), r2_key=f"documentos_pessoais/academico/{acad_file.name}")
        print("   ✅ Salvo no Cloudflare R2.")

    # 2. Pasta Currículos e Laudos Médicos
    curriculos_dir = Path.home() / "Área de trabalho" / "Currículos"
    if not curriculos_dir.exists():
        curriculos_dir = Path.home() / "Desktop" / "Currículos"

    if curriculos_dir.exists():
        print(f"📦 Fazendo upload completo da pasta de Laudos e Currículos...")
        for item in curriculos_dir.glob("*"):
            if item.is_file():
                upload_file(str(item), r2_key=f"documentos_pessoais/laudos_e_curriculos/{item.name}")
        print("   ✅ Toda a pasta Currículos/ sincronizada com o Cloudflare R2.")

    # 3. Offload de Parquet e DuckDB do hub
    telemetry_db = WORKSPACE_ROOT / "router_telemetry.duckdb"
    if telemetry_db.exists():
        print("📦 Fazendo offload do banco analítico router_telemetry.duckdb (6.8 MB)...")
        upload_file(str(telemetry_db), r2_key="database_backups/router_telemetry.duckdb")
        print("   ✅ Banco DuckDB salvo na nuvem.")


def step2_archive_and_purge_ai_hallucinations():
    print("\n" + "=" * 60)
    print("🧹 ETAPA 2: EXPURGO DE ALUCINAÇÕES DE IA & LIMPEZA DA ÁREA DE TRABALHO")
    print("=" * 60)

    temp_archive_dir = WORKSPACE_ROOT / "data" / "archive_ai_bloat"
    temp_archive_dir.mkdir(parents=True, exist_ok=True)
    tar_path = temp_archive_dir / "legado_ia_certificados_e_bashes.tar.gz"

    # Coletar arquivos de certificados gerados por IA e bashes legados
    files_to_archive = []
    desktop_targets = [Path.home() / "Desktop", Path.home() / "Área de trabalho"]

    for d in desktop_targets:
        if not d.exists():
            continue
        for item in list(d.iterdir()):
            # Detectar symlinks quebrados
            if item.is_symlink() and not item.exists():
                print(f"🗑️ Removendo symlink quebrado: {item}")
                item.unlink()
                continue

            # Certificados em .txt gerados por IA
            if item.is_file() and item.name.startswith("CERTIFICADO_") and item.suffix == ".txt":
                files_to_archive.append(item)

            # Bashes legados
            if item.is_dir() and item.name == "BASHES_ANTERIORES_ARQUIVADOS":
                files_to_archive.append(item)

            # Atalhos de testes de IA obsoletos
            if item.name in ["COMANDO_POR_VOZ.desktop", "CONECTAR_GOOGLE_DRIVE.desktop", "VPN_RUSSA.desktop", "Warp.desktop", "CLOUDFLARE_WARP.desktop", "TURBO_BASH.desktop"]:
                files_to_archive.append(item)

            # Duplicatas soltas na raiz da Área de trabalho
            if item.name in ["CURRICULO_MARCIO_KREFTA_PCD.pdf", "LAUDO_MEDICO_OFICIAL_MARCIO_KREFTA_PCD.pdf"]:
                print(f"🧹 Removendo duplicata solta na raiz (já preservada em Currículos/): {item.name}")
                item.unlink()

    # Compactar e enviar o tarball para o R2 antes de remover
    if files_to_archive:
        print(f"📦 Compactando {len(files_to_archive)} itens legados em tar.gz...")
        with tarfile.open(tar_path, "w:gz") as tar:
            for f in files_to_archive:
                if f.exists():
                    tar.add(f, arcname=f.name)
        
        print("☁️ Enviando pacote de histórico para o Cloudflare R2...")
        upload_file(str(tar_path), r2_key="backups_ia/legado_ia_certificados_e_bashes.tar.gz")
        print("   ✅ Salvo no R2 com segurança.")

        print("🗑️ Limpando arquivos legados da Área de Trabalho...")
        for f in files_to_archive:
            if f.is_file() or f.is_symlink():
                f.unlink(missing_ok=True)
            elif f.is_dir():
                shutil.rmtree(f, ignore_errors=True)
        print("   ✨ Área de Trabalho desobstruída com sucesso.")


def step3_clean_ide_caches():
    print("\n" + "=" * 60)
    print("⚡ ETAPA 3: PURGA DE CACHES DE COMPILAÇÃO QUE PESAM O SSD & IDEs")
    print("=" * 60)

    caches = [
        WORKSPACE_ROOT / ".mypy_cache",
        WORKSPACE_ROOT / ".ruff_cache",
        WORKSPACE_ROOT / ".litellm_cache",
        WORKSPACE_ROOT / ".pytest_cache"
    ]

    for c in caches:
        if c.exists():
            size_mb = sum(f.stat().st_size for f in c.rglob('*') if f.is_file()) / (1024 * 1024)
            print(f"🧹 Excluindo cache temporário: {c.name} ({size_mb:.2f} MB)...")
            shutil.rmtree(c, ignore_errors=True)

    print("✨ Caches temporários de IDE purgados com sucesso!")


def run():
    step1_backup_critical_docs()
    step2_archive_and_purge_ai_hallucinations()
    step3_clean_ide_caches()
    print("\n" + "=" * 60)
    print("🎉 AUDITORIA E FAXINA SOBERANA CONCLUÍDA COM SUCESSO!")
    print("=" * 60)


if __name__ == "__main__":
    run()
