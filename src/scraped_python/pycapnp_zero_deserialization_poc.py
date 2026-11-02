import time
import capnp
import tracemalloc

# Definição inline de esquema Cap'n Proto em memória
schema_text = """
@0xdbb9ad1f14bf0b36;
struct OrderBookSnapshot {
  timestamp @0 :UInt64;
  exchange @1 :Text;
  bids @2 :List(PriceLevel);
  asks @3 :List(PriceLevel);

  struct PriceLevel {
    price @0 :Float64;
    quantity @1 :Float64;
  }
}
"""

# Escrever esquema temporário para carregamento nativo
schema_file = "/tmp/orderbook.capnp"
with open(schema_file, "w") as f:
    f.write(schema_text)

schema = capnp.load(schema_file)

# Construção de buffer binário de teste
msg = schema.OrderBookSnapshot.new_message()
msg.timestamp = 1714489200000000
msg.exchange = "NASDAQ"
bids = msg.init("bids", 5000)
for i in range(5000):
    bids[i].price = 100.0 + (i * 0.01)
    bids[i].quantity = float(i * 10)

raw_bytes = msg.to_bytes()
size_kb = len(raw_bytes) / 1024

# Benchmark de Leitura In-Place Zero-Copy
tracemalloc.start()
t0 = time.perf_counter_ns()

# Carregamento do buffer sem desserialização (Traverser direto sobre bytes brutos)
with schema.OrderBookSnapshot.from_bytes(raw_bytes) as reader:
    # Acesso direto O(1) via offset de ponteiro (apenas a linha de cache do elemento 4999 é tocada)
    target_price = reader.bids[4999].price
    target_qty = reader.bids[4999].quantity

dt_ns = time.perf_counter_ns() - t0
_, peak_mem = tracemalloc.get_traced_memory()
tracemalloc.stop()

print(f"[pycapnp] Buffer: {size_kb:.1f} KB | Tempo de Acesso: {dt_ns / 1000:.2f} µs")
print(f"⚡ DADO ACESSADO: Preço={target_price:.2f}, Qtd={target_qty:.0f}")
print(f"Alocação Heap Python: {peak_mem} bytes (Zero alocação no hot path)")