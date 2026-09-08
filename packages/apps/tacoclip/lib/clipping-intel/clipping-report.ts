/**
 * ZERO-WASTE §26 — Relatório de clipagem por cliente da carteira TACO.
 * Lê os matches REAIS do funil determinístico (taco_article_matches ×
 * articles × taco_entities). Nada inventado: cliente sem match no período
 * aparece com lista vazia. 0 tokens.
 */
import { and, desc, eq, gte, isNull, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { articles } from "@/lib/db/schema"
import { tacoArticleMatches, tacoEntities } from "@/lib/db/schema-intel"
import { resolveOrganization } from "./reconcile"

export type ClippingEntry = {
  title: string
  url: string
  domain: string
  publishedAt: string | null
  matchType: string
  matchedTerm: string
  score: number
  discoveredAt: string
}

export type ClippingReport = {
  ok: true
  organizationName: string
  windowDays: number
  totalMatches: number
  clientsWithClipping: number
  clientsTotal: number
  clients: Array<{ client: string; generic: boolean; clippings: ClippingEntry[] }>
  ts: string
}

export async function buildClippingReport(input: {
  organization?: string | null
  days?: number
  perClient?: number
}): Promise<ClippingReport | { ok: false; error: string }> {
  const { org } = await resolveOrganization(input.organization)
  if (!org) return { ok: false, error: "Organização não resolvida." }

  const days = Math.max(1, Math.min(input.days ?? 30, 365))
  const perClient = Math.max(1, Math.min(input.perClient ?? 10, 50))
  const since = new Date(Date.now() - days * 864e5)

  const entities = await db
    .select()
    .from(tacoEntities)
    .where(
      and(
        eq(tacoEntities.organizationId, org.id),
        eq(tacoEntities.status, "active"),
        isNull(tacoEntities.deletedAt),
      ),
    )

  const rows = await db
    .select({
      entityId: tacoArticleMatches.entityId,
      matchType: tacoArticleMatches.matchType,
      matchedTerm: tacoArticleMatches.matchedTerm,
      score: tacoArticleMatches.deterministicScore,
      title: articles.title,
      url: articles.url,
      domain: articles.domain,
      publishedAt: articles.publishedAt,
      createdAt: tacoArticleMatches.createdAt,
    })
    .from(tacoArticleMatches)
    .innerJoin(articles, eq(articles.id, tacoArticleMatches.articleId))
    .where(
      and(
        eq(tacoArticleMatches.organizationId, org.id),
        gte(tacoArticleMatches.createdAt, since),
      ),
    )
    .orderBy(desc(sql`coalesce(${articles.publishedAt}, ${tacoArticleMatches.createdAt})`))

  const byEntity = new Map<string, ClippingEntry[]>()
  for (const r of rows) {
    const arr = byEntity.get(r.entityId) ?? []
    if (arr.length < perClient) {
      arr.push({
        title: r.title,
        url: r.url,
        domain: r.domain,
        publishedAt: r.publishedAt?.toISOString() ?? null,
        matchType: r.matchType,
        matchedTerm: r.matchedTerm,
        score: r.score,
        discoveredAt: r.createdAt.toISOString(),
      })
      byEntity.set(r.entityId, arr)
    }
  }

  const clients = entities
    .map((e) => ({
      client: e.displayName,
      generic: e.isGenericName,
      clippings: byEntity.get(e.id) ?? [],
    }))
    .sort((a, b) => b.clippings.length - a.clippings.length || a.client.localeCompare(b.client))

  return {
    ok: true,
    organizationName: org.name,
    windowDays: days,
    totalMatches: rows.length,
    clientsWithClipping: clients.filter((c) => c.clippings.length > 0).length,
    clientsTotal: clients.length,
    clients,
    ts: new Date().toISOString(),
  }
}
