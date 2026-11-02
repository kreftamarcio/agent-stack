# Source: transcript_full.jsonl (Line 676)
import time
from faster_fifo import Queue as FastQueue
from multiprocessing import Process, Queue as StandardQueue


def consumer_fast(q, total):
    count = 0
    while count < total:
        msgs = q.get_many(max_messages_to_get=1000)
        count += len(msgs)


def run_benchmark():
    n_msgs = 200_000
    payload = b"TRADE_TIC_123456_USD_BRL_5.1234"

    # Teste Faster-FIFO
    q_fast = FastQueue(max_size_bytes=100 * 1024 * 1024)
    p = Process(target=consumer_fast, args=(q_fast, n_msgs))
    p.start()

    t0 = time.perf_counter()
    # Inserção em batch atômico no anel compartilhado
    batch = [payload] * 1000
    for _ in range(n_msgs // 1000):
        q_fast.put_many(batch)

    p.join()
    dt_fast = time.perf_counter() - t0
    rate_fast = n_msgs / dt_fast

    print(f"[faster-fifo] {n_msgs:,} mensagens processadas em {dt_fast:.3f}s -> {rate_fast:,.0f} msgs/segundo")


if __name__ == "__main__":
    run_benchmark()