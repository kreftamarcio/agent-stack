# Source: transcript_full.jsonl (Line 678)
import os
import shutil
import time
import lance
import pyarrow as pa
import numpy as np

# Criação de tabela Arrow com 50.000 vetores de embedding (dimensão 128)
dim = 128
n_rows = 50_000
vectors = np.random.randn(n_rows, dim).astype(np.float32)

schema = pa.schema([
    pa.field("id", pa.int64()),
    pa.field("vector", pa.list_(pa.float32(), dim))
])

table = pa.Table.from_arrays(
    [pa.array(range(n_rows)), pa.FixedSizeListArray.from_arrays(vectors.flatten(), dim)],
    schema=schema
)

dataset_dir = "/tmp/forensic_lance_dataset"
if os.path.exists(dataset_dir):
    shutil.rmtree(dataset_dir)

# Gravação do dataset Lance estruturado
dataset = lance.write_dataset(table, dataset_dir)

# Benchmark de Random-Access e Projeção Seletiva Zero-Copy
t0 = time.perf_counter_ns()

# Busca pontual por índices específicos sem ler o restante do arquivo
indices = [42, 1337, 25000, 49999]
scanner = dataset.scanner(columns=["vector"], filter=f"id in {tuple(indices)}")
result_arrow = scanner.to_table()

dt_ms = (time.perf_counter_ns() - t0) / 1e6

print(f"[Lance Engine] 4 registros consultados de 50.000 em {dt_ms:.2f} ms")
print(f"⚡ ESTRUTURA ARROW RETORNADA: {result_arrow.num_rows} vetores | Dimensão: {dim}")
print(f"Interface PyCapsule: {hasattr(result_arrow, '__arrow_c_stream__')}")

# Limpeza
if os.path.exists(dataset_dir):
    shutil.rmtree(dataset_dir)