"""
TRI-ENGINE ROUTER & CONSENSUS
=============================
Multi-LLM adaptive routing (Gemini 3 Flash, Groq LPU, Anthropic Claude)
with consensus validation and DuckDB telemetry recording.
"""

from .analytics import RouterTelemetryRecorder
from .consensus import ConsensusResult, LLMConsensusValidator
from .router import EngineResponse, TriEngineRouter

__all__ = [
    "TriEngineRouter",
    "EngineResponse",
    "LLMConsensusValidator",
    "ConsensusResult",
    "RouterTelemetryRecorder",
]
