# Source: transcript_full.jsonl (Line 680)
"""
Forensic Benchmark: faster-fifo vs multiprocessing.Queue
Substrate: Linux 6.8+ Shared Memory Ring Buffer vs OS Pipes
"""
import os
import time
from multiprocessing import Process, Queue as StandardQueue
from faster_fifo import Queue as FastQueue

def consumer_fast(queue: FastQueue, total_msgs: int):
    os.sched_setaffinity(0, {2})  # Pinned no Core 2
    consumed = 0
    while consumed < total_msgs:
        batch = queue.get_many(max_messages_to_get=1000)
        consumed += len(batch)

def consumer_std(queue: StandardQueue, total_msgs: int):
    os.sched_setaffinity(0, {2})  # Pinned no Core 2
    consumed = 0
    while consumed < total_msgs:
        _ = queue.get()
        consumed += 1

def run_ipc_harness():
    n_messages = 150_000
    payload = b"EXEC_TRADE_TICKER_USDT_BRL_68500_QTY_10"
    os.sched_setaffinity(0, {1})  # Produtor Pinned no Core 1

    print(f"=================================================================")
    print(f" IPC MEMORY-RING BENCHMARK ({n_messages:,} mensagens de {len(payload)}B)")
    print(f"=================================================================")

    # 1. TESTE FASTER-FIFO (Shared Memory Lock-Free Ring)
    fast_q = FastQueue(max_size_bytes=50 * 1024 * 1024)
    p_fast = Process(target=consumer_fast, args=(fast_q, n_messages))
    p_fast.start()

    batch_payload = [payload] * 1000
    t0 = time.perf_counter_ns()
    for _ in range(n_messages // 1000):
        fast_q.put_many(batch_payload)
    p_fast.join()
    t_fast_s = (time.perf_counter_ns() - t0) / 1e9
    throughput_fast = n_messages / t_fast_s

    print(f" [faster-fifo] Tempo: {t_fast_s:6.3f} s | Throughput: {throughput_fast:10,.0f} msgs/s")

    # 2. TESTE MULTIPROCESSING.QUEUE (Baseline OS Pipe)
    std_q = StandardQueue()
    # Execução de amostra reduzida para evitar espera excessiva no pipe
    std_sample = 20_000
    p_std = Process(target=consumer_std, args=(std_q, std_sample))
    p_std.start()

    t0 = time.perf_counter_ns()
    for _ in range(std_sample):
        std_q.put(payload)
    p_std.join()
    t_std_s = (time.perf_counter_ns() - t0) / 1e9
    throughput_std = std_sample / t_std_s

    print(f" [Standard Q]  Tempo: {t_std_s:6.3f} s | Throughput: {throughput_std:10,.0f} msgs/s")
    print(f"-----------------------------------------------------------------")
    print(f" ⚡ ACELERAÇÃO DE IPC: {throughput_fast / throughput_std:5.2f}x mais veloz")
    print(f"=================================================================")

if __name__ == "__main__":
    run_ipc_harness()