# Source: transcript_full.jsonl (Line 676)
import json
import time
import tracemalloc
import msgspec


# Definição da Struct Contígua em Memória C
class OrderEvent(msgspec.Struct, gc=False):  # gc=False bypassa o Garbage Collector do Python
    order_id: int
    symbol: str
    price: float
    quantity: int
    active: bool


raw_payload = b'{"order_id": 994812, "symbol": "BTC-USD", "price": 68420.50, "quantity": 15, "active": true}'
decoder = msgspec.json.Decoder(OrderEvent)

# 1. Benchmark Baseline (json padrão)
tracemalloc.start()
t0 = time.perf_counter_ns()
for _ in range(100_000):
    data = json.loads(raw_payload)
t_json = (time.perf_counter_ns() - t0) / 1e6
_, peak_json = tracemalloc.get_traced_memory()
tracemalloc.stop()

# 2. Benchmark Ruptura (msgspec)
tracemalloc.start()
t0 = time.perf_counter_ns()
for _ in range(100_000):
    event = decoder.decode(raw_payload)
t_msgspec = (time.perf_counter_ns() - t0) / 1e6
_, peak_msgspec = tracemalloc.get_traced_memory()
tracemalloc.stop()

print(f"[JSON Nativo]    Tempo: {t_json:6.2f} ms | Pico Memória: {peak_json / 1024:6.1f} KB")
print(f"[msgspec Ruptura] Tempo: {t_msgspec:6.2f} ms | Pico Memória: {peak_msgspec / 1024:6.1f} KB")
print(f"⚡ ACELERAÇÃO: {t_json / t_msgspec:.2f}x mais veloz | Memória reduzida em {(1 - peak_msgspec / peak_json) * 100:.1f}%")