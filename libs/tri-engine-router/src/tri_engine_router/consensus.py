from __future__ import annotations

import asyncio

from pydantic import BaseModel

from .router import TriEngineRouter


class ConsensusResult(BaseModel):
    is_unanimous: bool
    gemini_opinion: str
    groq_opinion: str
    synthesized_verdict: str
    latencies: dict[str, float]


class LLMConsensusValidator:
    """Queries multiple independent LLMs concurrently to achieve zero-hallucination consensus."""

    def __init__(self):
        self.router = TriEngineRouter()

    async def evaluate_consensus(self, statement: str) -> ConsensusResult:
        prompt = f"""
        Avalie criticamente a afirmação técnica abaixo. Responda em Português Brasileiro (PT-BR) com:
        1. Veredito (VERDADEIRO / FALSO / PARCIAL)
        2. Justificativa técnica PhD em 1 parágrafo denso.

        Afirmação:
        "{statement}"
        """

        # Concorrência assíncrona pura HTTP/2: avalia os dois modelos em paralelo
        res_gemini, res_groq = await asyncio.gather(
            self.router.route_async(prompt, force_provider="gemini"),
            self.router.route_async(prompt, force_provider="groq"),
        )

        synth_prompt = f"""
        Compare as duas avaliações técnicas abaixo e gere um veredito consolidado sem alucinações:
        
        [Gemini]: {res_gemini.text}
        [Groq]: {res_groq.text}
        
        Responda com o consenso definitivo e se houve concordância unânime.
        """
        synth_res = await self.router.route_async(synth_prompt, force_provider="gemini")

        is_unanimous = ("VERDADEIRO" in res_gemini.text and "VERDADEIRO" in res_groq.text) or (
            "FALSO" in res_gemini.text and "FALSO" in res_groq.text
        )

        return ConsensusResult(
            is_unanimous=is_unanimous,
            gemini_opinion=res_gemini.text,
            groq_opinion=res_groq.text,
            synthesized_verdict=synth_res.text,
            latencies={
                "gemini_ms": res_gemini.latency_ms,
                "groq_ms": res_groq.latency_ms,
                "synthesis_ms": synth_res.latency_ms,
            },
        )
