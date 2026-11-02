"""
SORCERER CORE — ARSENAL DE IA DE ELITE (CHINA, JAPÃO & VALE DO SILÍCIO)
=======================================================================
"""

from .anti_hallucination import (
    AntiHallucinationAuditReport,
    AntiHallucinationEngine,
    EpistemicGrade,
    GroundedAssertion,
)
from .async_streams import AsyncComputeStream
from .fused_ops import (
    fast_shannon_entropy,
    fp8_dequantize_vector,
    fp8_quantize_vector,
    fused_online_softmax,
    fused_rope_embedding,
)
from .mla_attention import MLAMemoryStats, MultiHeadLatentAttention
from .radix_cache import RadixAttentionCache, RadixNode

__all__ = [
    "RadixAttentionCache",
    "RadixNode",
    "MultiHeadLatentAttention",
    "MLAMemoryStats",
    "fused_online_softmax",
    "fused_rope_embedding",
    "fast_shannon_entropy",
    "fp8_quantize_vector",
    "fp8_dequantize_vector",
    "AsyncComputeStream",
    "AntiHallucinationEngine",
    "AntiHallucinationAuditReport",
    "GroundedAssertion",
    "EpistemicGrade",
]
