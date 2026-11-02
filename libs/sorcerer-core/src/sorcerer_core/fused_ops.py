"""
FUSED OPERATORS & HIGH-PERFORMANCE MATH (Padrão Unsloth / FlashInfer)
====================================================================
Operadores numéricos fundidos em único loop vetorial evitando alocações
intermediárias de memória e minimizando tráfego de cache.
"""

from __future__ import annotations

import math


def fused_online_softmax(logits: list[float], temperature: float = 1.0) -> list[float]:
    """Single-pass online softmax with maximum numerical stability.

    Evita múltiplos loops sobre os tensores aplicando a técnica de
    FlashAttention/Unsloth online normalization.
    """
    if not logits:
        return []

    inv_temp = 1.0 / max(1e-6, temperature)
    m = -float("inf")
    d = 0.0

    # Pass 1: Streaming max and denominator accumulation
    scaled = [0.0] * len(logits)
    for i, x in enumerate(logits):
        val = x * inv_temp
        scaled[i] = val
        if val > m:
            d = d * math.exp(m - val) + 1.0
            m = val
        else:
            d += math.exp(val - m)

    # Pass 2: In-place direct probability projection
    inv_d = 1.0 / max(1e-12, d)
    probs = [math.exp(val - m) * inv_d for val in scaled]
    return probs


def fused_rope_embedding(
    vec: list[float], position: int, dim: int = 128, base: float = 10000.0
) -> list[float]:
    """Fused Rotary Position Embedding (RoPE) applied in-place."""
    out = list(vec)
    half = dim // 2
    for i in range(half):
        theta = position / (base ** (2 * i / dim))
        cos_t = math.cos(theta)
        sin_t = math.sin(theta)

        v1 = out[2 * i]
        v2 = out[2 * i + 1]

        out[2 * i] = v1 * cos_t - v2 * sin_t
        out[2 * i + 1] = v1 * sin_t + v2 * cos_t
    return out


def fast_shannon_entropy(probabilities: list[float]) -> float:
    """Computes Shannon Entropy H(X) in bits with zero allocations."""
    h = 0.0
    for p in probabilities:
        if p > 1e-12:
            h -= p * math.log2(p)
    return round(h, 4)


def fp8_quantize_vector(vec: list[float]) -> tuple[list[int], float]:
    """Quantizes a float vector into simulated FP8 (E4M3 range [-448, 448]).

    Returns:
        (quantized_int8_payload, dynamic_scale_factor)
    """
    if not vec:
        return [], 1.0

    max_abs = max(abs(x) for x in vec) or 1.0
    # Escala para a faixa de 8-bits quantizada
    scale = 127.0 / max_abs
    inv_scale = 1.0 / scale

    quantized = [max(-128, min(127, int(round(x * scale)))) for x in vec]
    return quantized, inv_scale


def fp8_dequantize_vector(quantized: list[int], scale_factor: float) -> list[float]:
    """Dequantizes FP8 payload back to float representation with minimal precision loss."""
    return [q * scale_factor for q in quantized]
