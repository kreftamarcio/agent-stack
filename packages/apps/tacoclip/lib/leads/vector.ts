/**
 * Upstash Vector — namespace lógico "tacoclip"
 *
 * Equivalente ao SDK Python:
 *   Index(url=..., token=...)
 *   index.upsert(vectors=[Vector(id=..., data=..., metadata=...)])
 *   index.query(data=..., top_k=..., include_metadata=True)
 *
 * Secrets: apenas process.env (nunca hardcode).
 */

import { Index } from "@upstash/vector"
import { IDEAL_CUSTOMER_PROFILE } from "./ceo-icp"

const NAMESPACE = "tacoclip"

export function isVectorConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_VECTOR_REST_URL && process.env.UPSTASH_VECTOR_REST_TOKEN,
  )
}

let _index: Index | null = null

/** Equivalente a: Index(url=..., token=...) */
export function getLeadsVector(): Index | null {
  if (!isVectorConfigured()) return null
  if (!_index) {
    _index = new Index({
      url: process.env.UPSTASH_VECTOR_REST_URL!,
      token: process.env.UPSTASH_VECTOR_REST_TOKEN!,
    })
  }
  return _index
}

export function leadToEmbeddingText(lead: {
  name?: string
  title?: string
  company?: string
  industry?: string
}): string {
  return [
    lead.name,
    lead.title,
    lead.company,
    lead.industry,
    "marketing assessoria imprensa performance demanda",
  ]
    .filter(Boolean)
    .join(" ")
}

/**
 * Equivalente a:
 * index.upsert(vectors=[Vector(id=..., data=..., metadata=...)])
 */
export async function upsertLeadEmbedding(
  leadId: string,
  text: string,
  metadata: Record<string, unknown> = {},
) {
  const index = getLeadsVector()
  if (!index) return { ok: false as const, skipped: true as const }

  // SDK JS aceita objeto único ou array de vetores
  await index.upsert([
    {
      id: `${NAMESPACE}:${leadId}`,
      data: text,
      metadata: {
        type: "lead",
        namespace: NAMESPACE,
        ...metadata,
      },
    },
  ])
  return { ok: true as const }
}

export async function ensureIcpSeed() {
  const index = getLeadsVector()
  if (!index) return { ok: false as const, skipped: true as const }

  await index.upsert([
    {
      id: `${NAMESPACE}:icp-ceo-2026`,
      data: IDEAL_CUSTOMER_PROFILE.icpEmbeddingText,
      metadata: {
        type: "icp",
        namespace: NAMESPACE,
        version: "2026-07-16",
      },
    },
  ])
  return { ok: true as const }
}

/**
 * Equivalente a:
 * index.query(data=..., top_k=..., include_metadata=True)
 */
export async function querySimilar(
  text: string,
  topK = 5,
): Promise<Array<{ id: string; score: number; metadata?: Record<string, unknown> }>> {
  const index = getLeadsVector()
  if (!index) return []

  const res = await index.query({
    data: text,
    topK,
    includeMetadata: true,
    // includeVectors: true  // só se precisar do embedding bruto
  })

  return (res ?? []).map((r) => ({
    id: String(r.id),
    score: Number(r.score ?? 0),
    metadata: (r.metadata as Record<string, unknown>) ?? undefined,
  }))
}
