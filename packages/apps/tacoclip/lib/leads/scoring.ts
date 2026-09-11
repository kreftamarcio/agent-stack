/**
 * Agente de Scoring Semântico
 * Preferência: Upstash Vector (namespace tacoclip)
 * Fallback: heurística lexical (sem gastar API)
 */

import { IDEAL_CUSTOMER_PROFILE } from "./ceo-icp"
import { ensureIcpSeed, isVectorConfigured, leadToEmbeddingText, querySimilar } from "./vector"
import type { RawLead, SemanticScoreResult } from "./types"

function tokenize(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length > 2),
  )
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0
  let inter = 0
  for (const t of a) if (b.has(t)) inter++
  const union = a.size + b.size - inter
  return union === 0 ? 0 : inter / union
}

/** Heurística local alinhada ao texto do ICP (sem Vector) */
export function heuristicSemanticScore(lead: RawLead): SemanticScoreResult {
  const leadText = leadToEmbeddingText(lead)
  const leadTokens = tokenize(leadText)
  const icpTokens = tokenize(IDEAL_CUSTOMER_PROFILE.icpEmbeddingText)
  const sim = jaccard(leadTokens, icpTokens)

  // 0..1 → 50..95 (piso razoável se já passou no verifier)
  const score = Math.round(50 + sim * 45)

  return {
    score: Math.min(95, Math.max(40, score)),
    similarCount: 0,
    topMatches: [],
    method: "heuristic",
  }
}

/**
 * Score semântico 0–100.
 * Com Vector: similaridade com embedding do ICP + leads qualificados.
 */
export async function calculateSemanticScore(lead: RawLead): Promise<SemanticScoreResult> {
  if (!isVectorConfigured()) {
    return heuristicSemanticScore(lead)
  }

  try {
    await ensureIcpSeed()
    const text = leadToEmbeddingText(lead)
    const matches = await querySimilar(text, 5)

    if (!matches.length) {
      return heuristicSemanticScore(lead)
    }

    // Upstash costuma retornar score de similaridade 0..1
    const best = matches[0]?.score ?? 0
    const avg =
      matches.reduce((s, m) => s + m.score, 0) / Math.max(1, matches.length)

    // Combina melhor match com média (mais estável)
    const combined = best * 0.65 + avg * 0.35
    const score = Math.round(Math.min(100, Math.max(0, combined * 100)))

    return {
      score,
      similarCount: matches.length,
      topMatches: matches.map((m) => ({ id: m.id, score: m.score })),
      method: "vector",
    }
  } catch (err) {
    console.error("[leads/scoring] vector failed, fallback heuristic", err)
    return heuristicSemanticScore(lead)
  }
}

export function combineScores(verificationScore: number, semanticScore: number): number {
  // Peso: regras de negócio 45% + semântica 55%
  return Math.round(verificationScore * 0.45 + semanticScore * 0.55)
}
