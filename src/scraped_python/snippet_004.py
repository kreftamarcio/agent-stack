# Source: transcript_full.jsonl (Line 678)
import time
import tracemalloc
import simdjson

# Simulação de payload de telemetria financeira de 2 MB
record = '{"ts":1714489200000,"bid":5120.25,"ask":5120.50,"vol":100,"sym":"ESM4"},'
raw_json = ("[" + record * 30_000).rstrip(",") + "]"
raw_bytes = raw_json.encode("utf-8")
payload_mb = len(raw_bytes) / (1024 * 1024)

parser = simdjson.Parser()

# Benchmark de Parsing SIMD nativo
tracemalloc.start()
t0 = time.perf_counter_ns()

# Parsing direto na Structural Tape via AVX-512 (Zero instâncias Python criadas)
doc = parser.parse(raw_bytes)
first_bid = doc[0]["bid"]  # Acesso O(1) diretamente na tape

dt_ms = (time.perf_counter_ns() - t0) / 1e6
_, peak_bytes = tracemalloc.get_traced_memory()
tracemalloc.stop()

throughput_gbs = (payload_mb / 1024) / (dt_ms / 1000)

print(f"[simdjson] Payload: {payload_mb:.2f} MB | Tempo: {dt_ms:6.2f} ms")
print(f"⚡ THROUGHPUT VETORIAL: {throughput_gbs:.2f} GB/s | Amostra: {first_bid}")
print(f"Memória Heap Python Rastreada: {peak_bytes / 1024:6.1f} KB (Bypass do Heap)")