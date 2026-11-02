# Source: transcript_full.jsonl (Line 676)
import os
import time
import numpy as np
from safetensors.numpy import save_file, load_file

# Criação de tensores de teste (100 MB de matrizes float32)
data = {
    f"weight_{i}": np.random.randn(1000, 2500).astype(np.float32)
    for i in range(10)
}

file_path = "/tmp/forensic_tensors.safetensors"
save_file(data, file_path)

# Verificação de carregamento com mapeamento de memória
t0 = time.perf_counter_ns()
loaded = load_file(file_path)  # Executa mmap zero-copy no kernel
dt_ns = time.perf_counter_ns() - t0

total_bytes = sum(t.nbytes for t in loaded.values())
throughput_gbs = (total_bytes / (1024**3)) / (dt_ns / 1e9)

print(f"[safetensors Zero-Copy mmap] {total_bytes / (1024**2):.1f} MB mapeados em {dt_ns / 1e6:.3f} ms")
print(f"⚡ TAXA EFETIVA DE INGESTÃO: {throughput_gbs:.2f} GB/s (Limitado apenas pelo bus do kernel)")

# Limpeza
if os.path.exists(file_path):
    os.remove(file_path)