/**
 * TACOCLIP — MÓDULO DE AVALIAÇÃO & MEDIÇÃO DE ACURÁCIA
 * =====================================================
 * Medição contínua contra golden sets e cálculo de métricas conformes.
 */

import {
  EvaluationResultSchema,
  type EvaluationResult,
  type MatchDecision,
} from "./contracts.js";

export interface GroundTruthItem {
  candidateId: string;
  expectedVerdict: "ACCEPT" | "REVIEW" | "REJECT";
  isHomonym?: boolean;
}

export function evaluateDecisions(
  decisions: MatchDecision[],
  groundTruth: GroundTruthItem[],
  evalId: string = "eval-run-001"
): EvaluationResult {
  const total = Math.min(decisions.length, groundTruth.length);

  if (total === 0) {
    return EvaluationResultSchema.parse({
      evalId,
      timestamp: new Date().toISOString(),
      totalFixtures: 0,
      correctDecisions: 0,
      falseAcceptCount: 0,
      reviewRate: 0.0,
      passed: true,
      notes: "Nenhuma fixture submetida para avaliação.",
    });
  }

  let correct = 0;
  let falseAccepts = 0;
  let reviewCount = 0;

  for (let i = 0; i < total; i++) {
    const dec = decisions[i];
    const gt = groundTruth[i];

    if (dec.decision === gt.expectedVerdict) {
      correct++;
    }

    // Falso positivo perigoso: esperado REJECT ou REVIEW, mas aceito
    if (dec.decision === "ACCEPT" && gt.expectedVerdict !== "ACCEPT") {
      falseAccepts++;
    }

    if (dec.decision === "REVIEW") {
      reviewCount++;
    }
  }

  const reviewRate = total > 0 ? reviewCount / total : 0.0;
  const passed = falseAccepts === 0 && correct / total >= 0.8;

  return EvaluationResultSchema.parse({
    evalId,
    timestamp: new Date().toISOString(),
    totalFixtures: total,
    correctDecisions: correct,
    falseAcceptCount: falseAccepts,
    reviewRate: Number(reviewRate.toFixed(4)),
    passed,
    notes: `Avaliação concluída: ${correct}/${total} corretas, ${falseAccepts} falsos aceites.`,
  });
}
