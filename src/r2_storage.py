#!/usr/bin/env python3
"""
⚡ Cloudflare R2 Sovereign Storage Manager (High-Speed S3 Edge Transport)
Operações de ultra-alta velocidade para upload, download, sincronização e URLs pré-assinadas.
Zero Egress Fees, CDN Anycast Global, 10 GB Free Tier Perpétuo.
"""

import os
import sys
import mimetypes
from pathlib import Path
from typing import List, Dict, Any, Optional
import urllib3
import boto3
from botocore.client import Config
from botocore.exceptions import ClientError

# Desativa alertas de validação de certificados causados por desvio de relógio
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

# Credenciais R2
# Segurança: id da conta e chaves vêm apenas do ambiente (.env, nunca commitado)
_CF_ACCOUNT_ID = os.getenv("CLOUDFLARE_ACCOUNT_ID", "")
R2_ENDPOINT = os.getenv("R2_ENDPOINT_URL", os.getenv("CLOUDFLARE_R2_ENDPOINT", f"https://{_CF_ACCOUNT_ID}.r2.cloudflarestorage.com"))
R2_ACCESS_KEY = os.getenv("R2_ACCESS_KEY_ID", os.getenv("CLOUDFLARE_R2_ACCESS_KEY_ID", ""))
R2_SECRET_KEY = os.getenv("R2_SECRET_ACCESS_KEY", os.getenv("CLOUDFLARE_R2_SECRET_ACCESS_KEY", ""))
DEFAULT_BUCKET = os.getenv("R2_DEFAULT_BUCKET", "sovereign-hub-files")


def get_r2_client(verify_ssl: bool = False):
    """Inicializa e retorna o cliente S3 configurado para Cloudflare R2."""
    return boto3.client(
        "s3",
        endpoint_url=R2_ENDPOINT,
        aws_access_key_id=R2_ACCESS_KEY,
        aws_secret_access_key=R2_SECRET_KEY,
        config=Config(signature_version="s3v4", s3={"addressing_style": "path"}),
        verify=verify_ssl
    )


def list_buckets() -> List[str]:
    """Lista todos os buckets da conta R2."""
    s3 = get_r2_client()
    res = s3.list_buckets()
    return [b["Name"] for b in res.get("Buckets", [])]


def list_objects(bucket: str = DEFAULT_BUCKET, prefix: str = "") -> List[Dict[str, Any]]:
    """Lista objetos dentro de um bucket com seus respectivos tamanhos e datas."""
    s3 = get_r2_client()
    paginator = s3.get_paginator("list_objects_v2")
    items = []
    for page in paginator.paginate(Bucket=bucket, Prefix=prefix):
        for obj in page.get("Contents", []):
            items.append({
                "key": obj["Key"],
                "size_bytes": obj["Size"],
                "size_mb": round(obj["Size"] / (1024 * 1024), 2),
                "last_modified": obj["LastModified"].isoformat()
            })
    return items


def upload_file(local_path: str, r2_key: Optional[str] = None, bucket: str = DEFAULT_BUCKET) -> Dict[str, Any]:
    """Faz upload de um arquivo local para o R2 com detecção automática de Content-Type."""
    local_p = Path(local_path)
    if not local_p.exists():
        raise FileNotFoundError(f"Arquivo local não encontrado: {local_path}")

    key = r2_key or local_p.name
    content_type, _ = mimetypes.guess_type(str(local_p))
    extra_args = {"ContentType": content_type} if content_type else {}

    s3 = get_r2_client()
    s3.upload_file(str(local_p), bucket, key, ExtraArgs=extra_args)
    file_size_mb = round(local_p.stat().st_size / (1024 * 1024), 2)

    return {
        "status": "success",
        "bucket": bucket,
        "key": key,
        "size_mb": file_size_mb,
        "content_type": content_type
    }


def download_file(r2_key: str, local_path: str, bucket: str = DEFAULT_BUCKET) -> str:
    """Faz download de um objeto do R2 para o disco local."""
    local_p = Path(local_path)
    local_p.parent.mkdir(parents=True, exist_ok=True)

    s3 = get_r2_client()
    s3.download_file(bucket, r2_key, str(local_p))
    return str(local_p.resolve())


def generate_presigned_url(r2_key: str, expiration_seconds: int = 3600, bucket: str = DEFAULT_BUCKET) -> str:
    """Gera uma URL temporária pré-assinada para download direto e compartilhamento ultra-rápido."""
    s3 = get_r2_client()
    return s3.generate_presigned_url(
        "get_object",
        Params={"Bucket": bucket, "Key": r2_key},
        ExpiresIn=expiration_seconds
    )


def sync_directory(
    local_dir: str,
    r2_prefix: str = "",
    bucket: str = DEFAULT_BUCKET,
    ignore_patterns: Optional[List[str]] = None
) -> Dict[str, Any]:
    """
    Sincroniza um diretório inteiro para o Cloudflare R2 com alta performance,
    ignorando diretórios pesados locais (.venv, __pycache__, .git).
    """
    if ignore_patterns is None:
        ignore_patterns = [".venv", ".git", "__pycache__", "node_modules", ".cache", "*.pyc"]

    local_root = Path(local_dir).resolve()
    if not local_root.is_dir():
        raise NotADirectoryError(f"Diretório inválido: {local_dir}")

    s3 = get_r2_client()
    uploaded_files = []
    total_bytes = 0

    for root, dirs, files in os.walk(local_root):
        dirs[:] = [d for d in dirs if not any(Path(d).match(pat) for pat in ignore_patterns)]

        for file in files:
            file_path = Path(root) / file
            if any(file_path.match(pat) for pat in ignore_patterns):
                continue

            rel_path = file_path.relative_to(local_root).as_posix()
            r2_key = f"{r2_prefix.rstrip('/')}/{rel_path}".lstrip('/')

            content_type, _ = mimetypes.guess_type(str(file_path))
            extra_args = {"ContentType": content_type} if content_type else {}

            s3.upload_file(str(file_path), bucket, r2_key, ExtraArgs=extra_args)
            size = file_path.stat().st_size
            total_bytes += size
            uploaded_files.append({"key": r2_key, "size_kb": round(size / 1024, 1)})

    return {
        "status": "success",
        "bucket": bucket,
        "files_uploaded": len(uploaded_files),
        "total_mb": round(total_bytes / (1024 * 1024), 2),
        "samples": uploaded_files[:10]
    }


if __name__ == "__main__":
    print("=" * 60)
    print("⚡ Cloudflare R2 Sovereign Storage — Teste Operacional")
    print("=" * 60)
    buckets = list_buckets()
    print("1. Buckets disponíveis:", buckets)

    # Teste de upload de arquivo
    test_path = Path("/tmp/r2_verification.json")
    test_path.write_text('{"status": "online", "engine": "Cloudflare R2", "storage_class": "Standard"}')
    res_up = upload_file(str(test_path), "audit/r2_verification.json")
    print("2. Upload de teste:", res_up)

    # Listagem
    objs = list_objects(prefix="audit/")
    print(f"3. Objetos listados ({len(objs)} encontrados):")
    for o in objs:
        print(f"   - {o['key']} ({o['size_bytes']} bytes)")

    # Presigned URL
    url = generate_presigned_url("audit/r2_verification.json", expiration_seconds=1800)
    print("4. URL Pré-assinada (30m):", url)
    print("=" * 60)
    print("Servidor R2 operando com sucesso.")
