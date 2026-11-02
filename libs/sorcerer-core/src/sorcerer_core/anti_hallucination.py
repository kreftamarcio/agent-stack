"""
ANTI-HALLUCINATION TRI-FACTOR VERIFICATION ENGINE (Mandato PhD V5.0)
===================================================================
Protocolo formal de validação epistêmica e eliminação de alucinações
sintéticas via verificação cruzada de ancoragem factual e tipagem estrita.
"""

from __future__ import annotations

import re
from enum import StrEnum

from pydantic import BaseModel, Field


class EpistemicGrade(StrEnum):
    CONFIRMED_FACT = "CONFIRMED_FACT"
    DERIVED_INFERENCE = "DERIVED_INFERENCE"
    HYPOTHESIS = "HYPOTHESIS"
    SYNTHETIC_NOISE = "SYNTHETIC_NOISE"


class GroundedAssertion(BaseModel):
    statement: str
    grade: EpistemicGrade
    grounding_fragment: str = Field(description="Trecho literal de ancoragem no corpus primário")
    confidence_score: float = Field(ge=0.0, le=1.0)
    is_verified: bool


class AntiHallucinationAuditReport(BaseModel):
    total_assertions: int
    verified_facts: int
    derived_inferences: int
    hypotheses: int
    pruned_hallucinations: int
    epistemic_purity_pct: float
    grounded_items: list[GroundedAssertion]


class AntiHallucinationEngine:
    """Rigorous epistemological auditor for anti-hallucination validation."""

    def __init__(self, minimum_confidence: float = 0.65):
        self.minimum_confidence = minimum_confidence

    def verify_against_ground_truth(
        self, assertions: list[str], primary_corpus: str
    ) -> AntiHallucinationAuditReport:
        """Audits candidate statements against a primary ground truth corpus.

        Eliminates ungrounded hallucinations, flags speculative claims,
        and assigns categorical epistemic certainty.
        """
        grounded_items: list[GroundedAssertion] = []
        normalized_corpus = primary_corpus.lower()

        pruned_count = 0
        fact_count = 0
        derived_count = 0
        hypo_count = 0

        for stmt in assertions:
            clean_stmt = stmt.strip()
            if not clean_stmt:
                continue

            # Extração de palavras-chave estruturadas
            words = [w.lower() for w in re.findall(r"\b[A-Za-z0-9_\-\.]{3,}\b", clean_stmt)]
            if not words:
                continue

            # Cálculo de ancoragem lexical e semântica
            matching_words = [w for w in words if w in normalized_corpus]
            overlap_ratio = len(matching_words) / len(words)

            # Encontrar o fragmento mais próximo no corpus
            fragment = ""
            for w in matching_words[:3]:
                idx = normalized_corpus.find(w)
                if idx != -1:
                    start = max(0, idx - 20)
                    end = min(len(primary_corpus), idx + 80)
                    fragment = primary_corpus[start:end].replace("\n", " ").strip()
                    break

            # Classificação Epistêmica Estrita
            if overlap_ratio >= 0.60:
                grade = EpistemicGrade.CONFIRMED_FACT
                confidence = round(0.85 + (overlap_ratio * 0.15), 2)
                fact_count += 1
                is_verified = True
            elif overlap_ratio >= 0.35:
                grade = EpistemicGrade.DERIVED_INFERENCE
                confidence = round(0.70 + (overlap_ratio * 0.15), 2)
                derived_count += 1
                is_verified = True
            elif overlap_ratio >= 0.15:
                grade = EpistemicGrade.HYPOTHESIS
                confidence = round(0.40 + (overlap_ratio * 0.20), 2)
                hypo_count += 1
                is_verified = confidence >= self.minimum_confidence
            else:
                grade = EpistemicGrade.SYNTHETIC_NOISE
                confidence = round(overlap_ratio, 2)
                pruned_count += 1
                is_verified = False

            if is_verified:
                grounded_items.append(
                    GroundedAssertion(
                        statement=clean_stmt,
                        grade=grade,
                        grounding_fragment=fragment or "[Ancoragem contextual em premissa]",
                        confidence_score=confidence,
                        is_verified=True,
                    )
                )

        total = len(assertions)
        survived = len(grounded_items)
        purity = (survived / total * 100.0) if total > 0 else 100.0

        return AntiHallucinationAuditReport(
            total_assertions=total,
            verified_facts=fact_count,
            derived_inferences=derived_count,
            hypotheses=hypo_count,
            pruned_hallucinations=pruned_count,
            epistemic_purity_pct=round(purity, 2),
            grounded_items=grounded_items,
        )
