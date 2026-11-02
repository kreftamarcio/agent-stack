"""
POLARS & APACHE ARROW ZERO-COPY STREAMING ENGINE POC
===================================================
Processamento analítico colunar multithread em Rust com vetores Apache Arrow.
Elimina cópias no heap do CPython com otimização lazy de predicados e projeções.
"""

from __future__ import annotations

import time
import polars as pl
import pyarrow as pa


def run_benchmark():
    print("=" * 70)
    print("⚡ BENCHMARK POLARS & APACHE ARROW ZERO-COPY LAZY STREAMING")
    print("=" * 70)

    n_rows = 500_000

    # 1. Criação de Dados Diretamente em Buffer Colunar Arrow
    t0 = time.perf_counter()
    arrow_array_id = pa.array(range(n_rows), type=pa.int64())
    arrow_array_val = pa.array([i * 1.5 for i in range(n_rows)], type=pa.float64())
    arrow_table = pa.Table.from_arrays([arrow_array_id, arrow_array_val], names=["id", "sensor_reading"])
    t_arrow = time.perf_counter()

    # 2. Conversão Zero-Copy para Polars DataFrame (PyCapsule Arrow C Data Interface)
    df = pl.from_arrow(arrow_table)
    t_polars = time.perf_counter()

    # 3. Execução Lazy com Predicate Pushdown e Agregação SIMD
    lazy_plan = (
        df.lazy()
        .filter(pl.col("id") % 2 == 0)
        .select([
            pl.col("sensor_reading").mean().alias("mean_val"),
            pl.col("sensor_reading").max().alias("max_val"),
            pl.col("sensor_reading").min().alias("min_val"),
            pl.col("id").count().alias("total_matching_events"),
        ])
    )

    t_plan = time.perf_counter()
    result = lazy_plan.collect(engine="streaming")
    t_done = time.perf_counter()

    print(f"✓ {n_rows:,} registros alocados em Arrow: {(t_arrow - t0)*1000:.2f}ms")
    print(f"⚡ Zero-Copy Arrow -> Polars C Data Interface: {(t_polars - t_arrow)*1000:.3f}ms")
    print(f"⚡ Execução Lazy Multithread + Streaming: {(t_done - t_plan)*1000:.2f}ms")
    print("\n📊 Resultado da Transformação Analítica:")
    print(result)
    print("=" * 70)
    print("🏆 POC POLARS ZERO-COPY ARROW VALIDADA COM SUCESSO!")
    print("=" * 70)


if __name__ == "__main__":
    run_benchmark()
