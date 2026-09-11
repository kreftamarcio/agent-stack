/**
 * Ponte carteira → clipagem jornalística (Módulo Mestre v2 §7, Fase 4).
 *
 * Para cada entidade ATIVA:
 *  1) monta EntityQueryProfile a partir do grafo (nome, aliases, cidades, temas,
 *     domínios, pessoas) — dados reais do banco, nunca inventados;
 *  2) gera famílias de consulta em 5 camadas (queries.ts) com a guarda de
 *     nomes genéricos;
 *  3) persiste em release_query_families (regeneração idempotente por entidade);
 *  4) opcionalmente registra fontes google_news_query (grátis, sem cota) que o
 *     cron diário de ingestão já sabe processar → clipping real em `articles`.
 *
 * Usa apenas as APIs gratuitas e ilimitadas como backbone (Google News RSS),
 * porque o RapidAPI está em 429 de cota — clipagem não pode depender disso.
 */
import { and, eq, isNull, inArray } from "drizzle-orm"
import { db } from "@/lib/db"
import { sources } from "@/lib/db/schema"
import {
  tacoEntities,
  tacoEntityAliases,
  releaseQueryFamilies,
} from "@/lib/db/schema-intel"
import { buildEntityQueryFamilies, coverageGaps, type EntityQueryProfile } from "./queries"
import { slugKey } from "./normalize"
import { resolveOrganization } from "./reconcile"

function hostFromUrl(u: string): string | null {
  try {
    return new URL(u.startsWith("http") ? u : `https://${u}`).hostname.replace(/^www\./, "")
  } catch {
    return null
  }
}

async function activeEntitiesWithProfiles(orgId: string) {
  const entities = await db
    .select()
    .from(tacoEntities)
    .where(
      and(
        eq(tacoEntities.organizationId, orgId),
        eq(tacoEntities.status, "active"),
        isNull(tacoEntities.deletedAt),
      ),
    )
  if (entities.length === 0) return []

  const ids = entities.map((e) => e.id)
  const aliases = await db
    .select()
    .from(tacoEntityAliases)
    .where(inArray(tacoEntityAliases.entityId, ids))
  const aliasByEntity = new Map<string, string[]>()
  for (const a of aliases) {
    const arr = aliasByEntity.get(a.entityId) ?? []
    arr.push(a.alias)
    aliasByEntity.set(a.entityId, arr)
  }

  return entities.map((e) => {
    const profile: EntityQueryProfile = {
      officialName: e.officialName,
      aliases: aliasByEntity.get(e.id) ?? [],
      isGeneric: e.isGenericName,
      cities: (e.targetCities as string[]) ?? [],
      themes: [
        ...((e.primaryThemes as string[]) ?? []),
        ...((e.secondaryThemes as string[]) ?? []),
      ],
      people: (e.people as string[]) ?? [],
      domains: ((e.websites as string[]) ?? [])
        .map(hostFromUrl)
        .filter((d): d is string => Boolean(d)),
      negativeTerms: (e.negativeTerms as string[]) ?? [],
    }
    return { entity: e, profile }
  })
}

export type MonitorResult = {
  ok: boolean
  organizationId: string
  organizationName: string
  activeEntities: number
  familiesCreated: number
  suppressedGenericBare: number
  coverageGaps: Array<{ entity: string; gaps: string[] }>
  ts: string
}

/** Gera e persiste as famílias de consulta (regeneração idempotente). */
export async function generateAndPersistMonitors(input: {
  organization?: string | null
}): Promise<MonitorResult | { ok: false; error: string }> {
  const { org } = await resolveOrganization(input.organization)
  if (!org) return { ok: false, error: "Organização não resolvida." }

  const rows = await activeEntitiesWithProfiles(org.id)
  let familiesCreated = 0
  let suppressedGenericBare = 0
  const gaps: Array<{ entity: string; gaps: string[] }> = []

  for (const { entity, profile } of rows) {
    const { families, suppressed } = buildEntityQueryFamilies(profile)
    suppressedGenericBare += suppressed.length
    const g = coverageGaps(profile)
    if (g.length) gaps.push({ entity: entity.displayName, gaps: g })

    // Regeneração idempotente: remove famílias antigas desta entidade e reinsere.
    await db.delete(releaseQueryFamilies).where(eq(releaseQueryFamilies.entityId, entity.id))
    for (const fam of families) {
      await db.insert(releaseQueryFamilies).values({
        organizationId: org.id,
        entityId: entity.id,
        layer: fam.layer,
        familyName: fam.familyName,
        queries: fam.queries,
        enabled: true,
        dailyBudget: fam.layer === 1 ? 8 : 4,
      })
      familiesCreated++
    }
  }

  return {
    ok: true,
    organizationId: org.id,
    organizationName: org.name,
    activeEntities: rows.length,
    familiesCreated,
    suppressedGenericBare,
    coverageGaps: gaps,
    ts: new Date().toISOString(),
  }
}

export type RegisterSourcesResult = {
  ok: boolean
  organizationId: string
  created: number
  skipped: number
  registered: Array<{ client: string; slug: string; query: string }>
  ts: string
}

/**
 * Registra fontes de clipping (grátis, sem cota) a partir das melhores
 * consultas de cada cliente ativo. Providers suportados (adapters reais do
 * pipeline): google_news_query (RSS Google News) e gdelt (cobertura
 * nacional/internacional pt+en). maxPerClient conservador p/ respeitar o
 * limite de 60s do cron Hobby — a ingestão roda em lotes. Idempotente por slug.
 */
export async function registerNewsSources(input: {
  organization?: string | null
  maxPerClient?: number
  provider?: "google_news_query" | "gdelt"
}): Promise<RegisterSourcesResult | { ok: false; error: string }> {
  const { org } = await resolveOrganization(input.organization)
  if (!org) return { ok: false, error: "Organização não resolvida." }

  const provider = input.provider ?? "google_news_query"
  const slugPrefix = provider === "gdelt" ? "taco-gdelt" : "taco"
  const nameTag = provider === "gdelt" ? "[TACO/GDELT]" : "[TACO]"
  const maxPerClient = Math.max(1, Math.min(input.maxPerClient ?? 1, 5))
  const rows = await activeEntitiesWithProfiles(org.id)

  let created = 0
  let skipped = 0
  const registered: Array<{ client: string; slug: string; query: string }> = []

  for (const { entity, profile } of rows) {
    const { families } = buildEntityQueryFamilies(profile)
    // Genérico: usa camada 2 (contexto). Não-genérico: camada 1 (identidade exata).
    const preferLayer = profile.isGeneric ? 2 : 1
    const fam =
      families.find((f) => f.layer === preferLayer) ??
      families.find((f) => f.layer === 2) ??
      families[0]
    if (!fam || fam.queries.length === 0) {
      skipped++
      continue
    }

    const region = ((entity.targetRegions as string[]) ?? [])[0] || "estadual"
    const picks = fam.queries.slice(0, maxPerClient)
    for (let i = 0; i < picks.length; i++) {
      const query = picks[i]!
      const slug = `${slugPrefix}-${slugKey(entity.officialName)}-q${i + 1}`.slice(0, 80)
      const inserted = await db
        .insert(sources)
        .values({
          slug,
          name: `${nameTag} ${entity.displayName} #${i + 1}`,
          type: provider,
          region,
          query,
          status: "active",
          statusReason: `Monitor de carteira TACO (Módulo Mestre v2) — ${provider} grátis`,
        })
        .onConflictDoNothing({ target: sources.slug })
        .returning({ id: sources.id })
      if (inserted.length > 0) {
        created++
        registered.push({ client: entity.displayName, slug, query })
      } else {
        skipped++
      }
    }
  }

  return {
    ok: true,
    organizationId: org.id,
    created,
    skipped,
    registered,
    ts: new Date().toISOString(),
  }
}
