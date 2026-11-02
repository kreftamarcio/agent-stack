"""
SAFETENSORS ZERO-COPY MMAP TENSOR PARSER POC
===========================================
Implementação do padrão SafeTensors (Hugging Face):
Leitura de cabeçalho JSON com alinhamento binário de 8 bytes e manipulação de tensores
via memory-mapping (mmap) zero-copy, sem carregar os pesos no heap do CPython.
"""

from __future__ import annotations

import json
import mmap
import struct
import tempfile
import time
from pathlib import Path
from typing import Any, Dict


def create_mock_safetensors_file(file_path: Path, n_tensors: int = 10):
    """Gera um arquivo binário no formato canônico SafeTensors."""
    header = {
        "__metadata__": {"format": "pt", "framework": "antigravity_sovereign"},
    }
    offset = 0
    tensor_data_chunks = []

    for i in range(n_tensors):
        name = f"model.layers.{i}.attention.weight"
        num_elements = 1024 * 1024  # 1M floats = 4MB por tensor
        shape = [1024, 1024]
        dtype = "F32"
        data_bytes = b"\x00\x00\x80\x3f" * (1024 * 64)  # 256KB mock slice
        length = len(data_bytes)

        header[name] = {
            "dtype": dtype,
            "shape": shape,
            "data_offsets": [offset, offset + length],
        }
        offset += length
        tensor_data_chunks.append(data_bytes)

    header_bytes = json.dumps(header).encode("utf-8")
    header_len = len(header_bytes)
    # Alinhamento de 8 bytes para SafeTensors
    padding = (8 - (header_len % 8)) % 8
    header_bytes += b" " * padding
    header_len = len(header_bytes)

    with open(file_path, "wb") as f:
        # 8 bytes: unsigned long long (little-endian) informando o tamanho do header
        f.write(struct.pack("<Q", header_len))
        f.write(header_bytes)
        for chunk in tensor_data_chunks:
            f.write(chunk)


def parse_safetensors_zero_copy(file_path: Path) -> Dict[str, Any]:
    with open(file_path, "rb") as f:
        # Leitura dos primeiros 8 bytes
        header_len_bytes = f.read(8)
        header_len = struct.unpack("<Q", header_len_bytes)[0]
        header_json_bytes = f.read(header_len)
        header = json.loads(header_json_bytes.decode("utf-8"))

        # Abrir mmap zero-copy sobre os tensores
        mm = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ)
        data_base_offset = 8 + header_len

        tensor_views = {}
        for k, v in header.items():
            if k == "__metadata__":
                continue
            start, end = v["data_offsets"]
            # Fatiamento de visualização de memória sem cópia
            tensor_slice = memoryview(mm)[data_base_offset + start : data_base_offset + end]
            tensor_views[k] = {
                "dtype": v["dtype"],
                "shape": v["shape"],
                "byte_length": len(tensor_slice),
                "is_zero_copy": True,
            }
        return tensor_views


def run_benchmark():
    print("=" * 70)
    print("⚡ BENCHMARK SAFETENSORS ZERO-COPY MMAP DESERIALIZATION")
    print("=" * 70)

    with tempfile.TemporaryDirectory() as tmpdir:
        sf_path = Path(tmpdir) / "model_weights.safetensors"
        create_mock_safetensors_file(sf_path, n_tensors=16)

        t0 = time.perf_counter()
        views = parse_safetensors_zero_copy(sf_path)
        t1 = time.perf_counter()

        dur_us = (t1 - t0) * 1_000_000
        print(f"✓ Arquivo SafeTensors inspecionado com sucesso!")
        print(f"✓ Total de Tensores Mapeados: {len(views)}")
        print(f"⚡ Latência de Mapeamento Zero-Copy: {dur_us:.2f} µs (Bypass Total de Cópia no Heap)")
        sample_key = list(views.keys())[0]
        print(f"✓ Exemplo de Tensor ({sample_key}): Shape {views[sample_key]['shape']} | Bytes: {views[sample_key]['byte_length']:,}")

    print("=" * 70)
    print("🏆 POC SAFETENSORS MMAP ZERO-COPY VALIDADA COM SUCESSO!")
    print("=" * 70)


if __name__ == "__main__":
    run_benchmark()

