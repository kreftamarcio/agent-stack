/**
 * ZERO-WASTE §7 — aplica as âncoras por cliente ao grafo (merge ADITIVO).
 * Nunca sobrescreve: une arrays existentes com os do seed (dedupe por chave).
 * Cada entidade enriquecida ganha evidence_reference type=manual.
 */
import { and, eq, isNull } from "drizzle-orm"
import { db } from "@/lib/db"
import { evidenceReferences, tacoEntities } from "@/lib/db/schema-intel"
import { CLIENT_ANCHORS } from "./anchors-seed"
import { nameKeys, strictKey } from "./normalize"
import { resolveOrganization } from "./reconcile"

function mergeUnique(current: string[] | null | undefined, add: string[] | undefined): string[] {
  const out: string[] = [...(current ?? [])]
  const seen = new Set(out.map((s) => strictKey(s)))
  for (const s of add ?? []) {
    const k = strictKey(s)
    if (!k || seen.has(k)) continue
    seen.add(k)
    out.push(s)
  }
  return out
}

export async function enrichAnchors(input: { organization?: string | null }): Promise<{
  ok: boolean
  error?: string
  updated: number
  notFound: string[]
  details: Array<{ name: string; added: Record<string, number> }>
}> {
  const { org } = await resolveOrganization(input.organization)
  if (!org) return { ok: false, error: "Organização não resolvida.", updated: 0, notFound: [], details: [] }

  const entities = await db
    .select()
    .from(tacoEntities)
    .where(and(eq(tacoEntities.organizationId, org.id), isNull(tacoEntities.deletedAt)))
  const byKey = new Map(entities.map((e) => [nameKeys(e.officialName).strict, e]))

  let updated = 0
  const notFound: string[] = []
  const details: Array<{ name: string; added: Record<string, number> }> = []

  for (const seed of CLIENT_ANCHORS) {
    const e = byKey.get(nameKeys(seed.name).strict)
    if (!e) {
      notFound.push(seed.name)
      continue
    }
    const next = {
      targetCities: mergeUnique(e.targetCities as string[], seed.cities),
      people: mergeUnique(e.people as string[], seed.people),
      relatedOrganizations: mergeUnique(e.relatedOrganizations as string[], seed.projects),
      primaryThemes: mergeUnique(e.primaryThemes as string[], seed.themes),
      positiveTerms: mergeUnique(e.positiveTerms as string[], seed.positive),
      negativeTerms: mergeUnique(e.negativeTerms as string[], seed.negative),
    }
    const added: Record<string, number> = {}
    let changed = false
    for (const [k, v] of Object.entries(next)) {
      const before = ((e as unknown as Record<string, unknown>)[k] as string[] | null)?.length ?? 0
      if (v.length !== before) {
        added[k] = v.length - before
        changed = true
      }
    }
    if (!changed) continue

    await db
      .update(tacoEntities)
      .set({ ...next, updatedAt: new Date() })
      .where(eq(tacoEntities.id, e.id))

    await db.insert(evidenceReferences).values({
      organizationId: org.id,
      type: "manual",
      sourceId: "modulo-zero-waste-2026-07",
      extractedValue: `Âncoras §7 aplicadas a ${seed.name}: ${JSON.stringify(added)}`,
      confidence: 0.85,
      verifiedBy: "equipe-taco-modulo3",
    })

    updated++
    details.push({ name: seed.name, added })
  }

  return { ok: true, updated, notFound, details }
}
