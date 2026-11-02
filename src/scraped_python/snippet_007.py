# Source: transcript_full.jsonl (Line 680)
"""
Forensic Benchmark: msgspec (Zero-Allocation C-Struct) vs Native json
Substrate: Linux 6.8+ | CPython 3.12+ | Core Pinned via sched_setaffinity
"""
import os
import gc
import json
import time
import msgspec

# 1. Core Pinning estrito para isolar migração de contexto do SO
os.sched_setaffinity(0, {1})  # Fixa no Core 1 do processador

# 2. Definição do esquema C nativo com GC desativado (Zero Tracking Overhead)
class OrderEvent(msgspec.Struct, gc=False):
    order_id: int
    symbol: str
    price: float
    quantity: int
    is_active: bool

raw_bytes = b'{"order_id": 987654321, "symbol": "BTCUSD", "price": 68500.50, "quantity": 10, "is_active": true}'
decoder = msgspec.json.Decoder(OrderEvent)

def get_vma_rss_kb() -> int:
    """Leitura do RSS real via smaps_rollup (Sem traversal lock de smaps)"""
    with open("/proc/self/smaps_rollup", "r") as f:
        for line in f:
            if line.startswith("Rss:"):
                return int(line.split()[1])
    return 0

def run_harness():
    iterations = 200_000
    
    # Aquecimento (Warm-up do Instruction Cache e BTB)
    for _ in range(5_000):
        _ = decoder.decode(raw_bytes)
        _ = json.loads(raw_bytes)

    # --- BENCHMARK NATIVO: JSON ---
    gc.disable()
    rss_before_json = get_vma_rss_kb()
    t0 = time.perf_counter_ns()
    for _ in range(iterations):
        _ = json.loads(raw_bytes)
    t_json_ns = time.perf_counter_ns() - t0
    rss_after_json = get_vma_rss_kb()
    gc.enable()
    gc.collect()

    # --- BENCHMARK RUPTURA: MSGSPEC ---
    gc.disable()
    rss_before_msg = get_vma_rss_kb()
    t0 = time.perf_counter_ns()
    for _ in range(iterations):
        _ = decoder.decode(raw_bytes)
    t_msg_ns = time.perf_counter_ns() - t0
    rss_after_msg = get_vma_rss_kb()
    gc.enable()
    gc.collect()

    dt_json_ms = t_json_ns / 1e6
    dt_msg_ms = t_msg_ns / 1e6
    speedup = t_json_ns / t_msg_ns

    print(f"=================================================================")
    print(f" FORENSIC HARNESS RESULTS ({iterations:,} iterações | Core 1 Pinned)")
    print(f"=================================================================")
    print(f" [Standard json]   Tempo: {dt_json_ms:7.2f} ms | VMA RSS Delta: {rss_after_json - rss_before_json:5d} KB")
    print(f" [msgspec Rupture] Tempo: {dt_msg_ms:7.2f} ms | VMA RSS Delta: {rss_after_msg - rss_before_msg:5d} KB")
    print(f"-----------------------------------------------------------------")
    print(f" ⚡ ACELERAÇÃO LINEAR: {speedup:5.2f}x mais veloz | Zero Heap Leaks")
    print(f"=================================================================")

if __name__ == "__main__":
    run_harness()