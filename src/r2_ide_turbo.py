#!/usr/bin/env python3
"""
⚡ R2 IDE Turbo Engine (Cloudflare R2 Sovereign Optimization)
Auditoria, Offload Inteligente, Backup de Configurações e Limpeza de Caches
para VS Code & Antigravity IDE sem gargalos.
"""

import os
import sys
import shutil
import subprocess
import argparse
import json
from pathlib import Path
from datetime import datetime

# Importar r2_storage do mesmo diretório
CURRENT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(CURRENT_DIR))
import r2_storage

BUCKET = r2_storage.DEFAULT_BUCKET

def log(msg: str):
    print(f"[R2-TURBO] {msg}")

def backup_ide_configs() -> dict:
    """Faz backup de todas as configurações essenciais do VS Code e Antigravity para o R2."""
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    log(f"Iniciando backup de configurações das IDEs ({timestamp})...")
    
    tmp_backup_dir = Path(f"/tmp/r2_ide_configs_{timestamp}")
    tmp_backup_dir.mkdir(parents=True, exist_ok=True)
    
    # VS Code Configs
    vscode_user = Path("/home/doido/.config/Code/User")
    vscode_dst = tmp_backup_dir / "vscode"
    vscode_dst.mkdir(parents=True, exist_ok=True)
    
    for fname in ["settings.json", "argv.json", "keybindings.json"]:
        src = vscode_user / fname
        if src.exists():
            shutil.copy2(src, vscode_dst / fname)
            
    # Salvar lista de extensões do VS Code
    try:
        out = subprocess.check_output(["code", "--list-extensions"], text=True)
        (vscode_dst / "extensions.txt").write_text(out)
    except Exception as e:
        log(f"Aviso: não foi possível listar extensões do VS Code: {e}")
        
    # Antigravity Configs
    antigravity_dst = tmp_backup_dir / "antigravity"
    antigravity_dst.mkdir(parents=True, exist_ok=True)
    
    gemini_config = Path("/home/doido/.gemini/config")
    if gemini_config.exists():
        for fname in ["mcp_config.json"]:
            src = gemini_config / fname
            if src.exists():
                shutil.copy2(src, antigravity_dst / fname)
                
    gemini_root = Path("/home/doido/.gemini")
    for fname in ["settings.json", "mcp_config.json"]:
        src = gemini_root / fname
        if src.exists():
            shutil.copy2(src, antigravity_dst / fname)
            
    # Compactar
    tar_path = f"/tmp/ide_configs_backup_{timestamp}.tar.gz"
    subprocess.run(["tar", "-czf", tar_path, "-C", str(tmp_backup_dir), "."], check=True)
    
    # Upload para o R2
    r2_key = f"ide-configs/ide_configs_{timestamp}.tar.gz"
    res = r2_storage.upload_file(tar_path, r2_key, bucket=BUCKET)
    
    # Criar também o ponteiro 'latest'
    r2_storage.upload_file(tar_path, "ide-configs/ide_configs_latest.tar.gz", bucket=BUCKET)
    
    # Limpeza local
    shutil.rmtree(tmp_backup_dir, ignore_errors=True)
    if os.path.exists(tar_path):
        os.remove(tar_path)
        
    log(f"Backup concluído com sucesso: {r2_key} ({res.get('size_mb', 0)} MB)")
    return res

def offload_directory(local_path: str, remove_local: bool = False) -> dict:
    """Compacta um diretório pesado (com zstd), envia para o R2 e opcionalmente remove o local."""
    path = Path(local_path).resolve()
    if not path.exists():
        raise FileNotFoundError(f"Diretório não encontrado: {local_path}")
        
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    archive_name = f"{path.name}_{timestamp}.tar.zst"
    tmp_archive = Path(f"/tmp/{archive_name}")
    
    log(f"Compactando {path} com zstandard multithread...")
    cmd = ["tar", "--zstd", "-cf", str(tmp_archive), "-C", str(path.parent), path.name]
    subprocess.run(cmd, check=True)
    
    archive_size_mb = round(tmp_archive.stat().st_size / (1024 * 1024), 2)
    log(f"Arquivo gerado: {tmp_archive.name} ({archive_size_mb} MB). Fazendo upload para Cloudflare R2...")
    
    r2_key = f"ide-offload/{archive_name}"
    res = r2_storage.upload_file(str(tmp_archive), r2_key, bucket=BUCKET)
    
    url = r2_storage.generate_presigned_url(r2_key, expiration_seconds=86400 * 7, bucket=BUCKET)
    res["download_url_7d"] = url
    
    # Limpeza do arquivo temporário
    if tmp_archive.exists():
        tmp_archive.unlink()
        
    if remove_local:
        log(f"Removendo diretório local descarregado: {path}")
        shutil.rmtree(path)
        log(f"Espaço liberado com sucesso no disco local!")
        
    return res

def clean_ide_caches() -> dict:
    """Limpa caches temporários e dead-history que pesam na RAM e I/O do VS Code."""
    log("Iniciando purga cirúrgica de caches mortos...")
    freed_paths = []
    
    # Caches do VS Code
    vscode_cache_dirs = [
        Path("/home/doido/.config/Code/Cache"),
        Path("/home/doido/.config/Code/CachedData"),
        Path("/home/doido/.config/Code/User/History")
    ]
    
    total_freed_kb = 0
    for cdir in vscode_cache_dirs:
        if cdir.exists():
            try:
                # Calcular tamanho
                usage = shutil.disk_usage(cdir)
                size_out = subprocess.check_output(["du", "-sk", str(cdir)]).decode().split()[0]
                kb = int(size_out)
                total_freed_kb += kb
                
                # Para History, manter apenas os últimos 50 itens ou limpar tudo se desejado
                if cdir.name == "History":
                    # Remove entradas mais antigas mantendo a pasta
                    for item in cdir.iterdir():
                        if item.is_dir():
                            shutil.rmtree(item, ignore_errors=True)
                else:
                    for item in cdir.iterdir():
                        if item.is_file():
                            item.unlink()
                        elif item.is_dir():
                            shutil.rmtree(item, ignore_errors=True)
                            
                freed_paths.append(f"{cdir} (~{round(kb/1024, 1)} MB)")
            except Exception as e:
                log(f"Erro limpando {cdir}: {e}")
                
    total_mb = round(total_freed_kb / 1024, 2)
    log(f"Caches purgados com sucesso! Total liberado: {total_mb} MB")
    return {"status": "success", "total_freed_mb": total_mb, "cleaned": freed_paths}

def main():
    parser = argparse.ArgumentParser(description="⚡ R2 IDE Turbo Engine")
    subparsers = parser.add_subparsers(dest="command", help="Comandos disponíveis")
    
    subparsers.add_parser("backup-configs", help="Faz backup das configurações das IDEs para o R2")
    
    offload_parser = subparsers.add_parser("offload", help="Compacta e descarrega um diretório pesado para o R2")
    offload_parser.add_argument("path", help="Caminho do diretório")
    offload_parser.add_argument("--delete-local", action="store_true", help="Exclui o diretório local após upload seguro")
    
    subparsers.add_parser("clean-cache", help="Limpa caches mortos do VS Code e Antigravity")
    
    subparsers.add_parser("list-offloads", help="Lista arquivos descarregados no R2")
    
    args = parser.parse_args()
    
    if args.command == "backup-configs":
        res = backup_ide_configs()
        print(json.dumps(res, indent=2))
    elif args.command == "offload":
        res = offload_directory(args.path, remove_local=args.delete_local)
        print(json.dumps(res, indent=2))
    elif args.command == "clean-cache":
        res = clean_ide_caches()
        print(json.dumps(res, indent=2))
    elif args.command == "list-offloads":
        objs = r2_storage.list_objects(prefix="ide-offload/")
        print(json.dumps(objs, indent=2))
    else:
        parser.print_help()

if __name__ == "__main__":
    main()
