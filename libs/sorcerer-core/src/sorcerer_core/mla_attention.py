"""
MULTI-HEAD LATENT ATTENTION (MLA) ENGINE (Padrão DeepSeek AI)
============================================================
Implementação do mecanismo cirúrgico de compressão de KV-Cache
que reduz em até 93.3% a pegada de memória de atenção em inferência,
projetando chaves e valores para um espaço latente unificado (c_t^{KV}).
"""

from __future__ import annotations

import math
import random
from dataclasses import dataclass
from typing import Any


@dataclass
class MLAMemoryStats:
    seq_len: int
    num_heads: int
    head_dim: int
    latent_dim: int
    traditional_kv_bytes: int
    mla_latent_kv_bytes: int
    memory_savings_pct: float
    vram_reduction_factor: str


class MultiHeadLatentAttention:
    """DeepSeek Multi-Head Latent Attention (MLA) Projector & Memory Optimizer."""

    def __init__(
        self,
        hidden_dim: int = 2048,
        num_heads: int = 16,
        head_dim: int = 128,
        latent_dim: int = 128,  # d_c << 2 * num_heads * head_dim
    ):
        self.hidden_dim = hidden_dim
        self.num_heads = num_heads
        self.head_dim = head_dim
        self.latent_dim = latent_dim
        self.scale = 1.0 / math.sqrt(head_dim)

        # Projeção de Compressão Down-projection: W_DKV in R^{latent_dim x hidden_dim}
        random.seed(42)
        self.w_dkv = [
            [random.gauss(0, 0.02) for _ in range(hidden_dim)] for _ in range(latent_dim)
        ]
        # Matrizes de Up-projection nos registradores: W_UK e W_UV
        self.w_uk = [
            [random.gauss(0, 0.02) for _ in range(latent_dim)]
            for _ in range(num_heads * head_dim)
        ]
        self.w_uv = [
            [random.gauss(0, 0.02) for _ in range(latent_dim)]
            for _ in range(num_heads * head_dim)
        ]

    def compress_kv(self, hidden_vector: list[float]) -> list[float]:
        """Down-projects hidden state h_t into compressed latent vector c_t^{KV}."""
        # c = W_DKV @ h
        latent = [0.0] * self.latent_dim
        for i in range(self.latent_dim):
            row = self.w_dkv[i]
            s = 0.0
            for j in range(len(hidden_vector)):
                s += row[j] * hidden_vector[j]
            latent[i] = s
        return latent

    def decompress_to_heads(
        self, latent_kv: list[float]
    ) -> tuple[list[list[float]], list[list[float]]]:
        """Decompresses latent vector on-the-fly into per-head K and V representations."""
        total_dim = self.num_heads * self.head_dim
        k_flat = [0.0] * total_dim
        v_flat = [0.0] * total_dim

        for i in range(total_dim):
            row_k = self.w_uk[i]
            row_v = self.w_uv[i]
            sk = 0.0
            sv = 0.0
            for j in range(self.latent_dim):
                lj = latent_kv[j]
                sk += row_k[j] * lj
                sv += row_v[j] * lj
            k_flat[i] = sk
            v_flat[i] = sv

        # Segmentação por heads
        k_heads = [k_flat[h * self.head_dim : (h + 1) * self.head_dim] for h in range(self.num_heads)]
        v_heads = [v_flat[h * self.head_dim : (h + 1) * self.head_dim] for h in range(self.num_heads)]
        return k_heads, v_heads

    def calculate_memory_stats(self, seq_len: int, dtype_bytes: int = 2) -> MLAMemoryStats:
        """Calculates precise VRAM footprint comparison between standard MHA and DeepSeek MLA.

        Standard MHA: 2 * seq_len * num_heads * head_dim * dtype_bytes
        DeepSeek MLA: seq_len * latent_dim * dtype_bytes
        """
        traditional_bytes = 2 * seq_len * self.num_heads * self.head_dim * dtype_bytes
        mla_bytes = seq_len * self.latent_dim * dtype_bytes

        savings_pct = (1.0 - (mla_bytes / traditional_bytes)) * 100.0
        factor = traditional_bytes / max(1, mla_bytes)

        return MLAMemoryStats(
            seq_len=seq_len,
            num_heads=self.num_heads,
            head_dim=self.head_dim,
            latent_dim=self.latent_dim,
            traditional_kv_bytes=traditional_bytes,
            mla_latent_kv_bytes=mla_bytes,
            memory_savings_pct=round(savings_pct, 2),
            vram_reduction_factor=f"{factor:.1f}x menor",
        )

    def benchmark_comparison(self, seq_len: int = 8192) -> dict[str, Any]:
        stats = self.calculate_memory_stats(seq_len)
        return {
            "context_length": seq_len,
            "standard_mha_kv_mb": round(stats.traditional_kv_bytes / (1024 * 1024), 2),
            "deepseek_mla_kv_mb": round(stats.mla_latent_kv_bytes / (1024 * 1024), 2),
            "vram_saved_percentage": f"{stats.memory_savings_pct}%",
            "vram_efficiency_multiplier": stats.vram_reduction_factor,
        }

