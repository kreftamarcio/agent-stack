# Source: transcript_full.jsonl (Line 680)
"""
Forensic Benchmark: Lance Columnar Engine vs Raw Arrow Table Lookups
Substrate: Linux 6.8+ NVMe Direct Columnar Random Access
"""
import os
import shutil
import time
import lance
import pyarrow as pa
import numpy as np

# 1. Configuração do ambiente e dados vetoriais
dataset_path = "/tmp/forensic_lance_test_dataset"
if os.path.exists(dataset_path):
    shutil.rmtree(dataset_path)

dim = 128
n_rows = 100_000
vectors = np.random.randn(n_rows, dim).astype(np.float32)

schema = pa.schema([
    pa.field("id", pa.int64()),
    pa.field("vector", pa.list_(pa.float32(), dim))
])

table = pa.Table.from_arrays([
    pa.array(range(n_rows)),
    pa.FixedSizeListArray.from_arrays(vectors.flatten(), dim)
], schema=schema)

# 2. Persistência no formato colunar de 2ª geração
dataset = lance.write_dataset(table, dataset_path)

def run_lance_harness():
    os.sched_setaffinity(0, {3})  # Pinned no Core 3
    target_ids = (42, 10_000, 50_000, 99_999)

    print(f"=================================================================")
    print(f" LANCE ENGINE RANDOM ACCESS HARNESS ({n_rows:,} vetores x {dim}D)")
    print(f"=================================================================")

    # Teste de busca pontual de vetores sem carregar os 100k itens
    t0 = time.perf_counter_ns()
    scanner = dataset.scanner(
        columns=["id", "vector"],
        filter=f"id in {target_ids}"
    )
    result_table = scanner.to_table()
    dt_ms = (time.perf_counter_ns() - t0) / 1e6

    print(f" Registros recuperados: {result_table.num_rows} registros")
    print(f" Latência de busca aleatória: {dt_ms:.3f} ms")
    print(f" Interface PyCapsule (Arrow C Data): {hasattr(result_table, '__arrow_c_stream__')}")
    print(f"=================================================================")

    # Limpeza
    if os.path.exists(dataset_path):
        shutil.rmtree(dataset_path)

if __name__ == "__main__":
    run_lance_harness()