"use server"

import { desc, eq, gte, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { articles, articleAnalysis, sources } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"

export type DashboardData = {
  mentionsPerDay: Array<{ day: string; total: number }>
  sentimentByVehicle: Array<{
    vehicle: string
    positivo: number
    neutro: number
    negativo: number
  }>
  topVehicles: Array<{ vehicle: string; total: number }>
  topEntities: Array<{ entity: string; kind: string; total: number }>
  regionRanking: Array<{ region: string; total: number }>
  totals: { articles: number; analyzed: number; pending: number; sources: number }
}

const DAYS = 14

export async function getDashboardData(): Promise<DashboardData> {
  await getUserId()
  const since = new Date()
  since.setDate(since.getDate() - DAYS)

  const mentionsPerDay = await db
    .select({
      day: sql<string>`to_char(coalesce(${articles.publishedAt}, ${articles.createdAt}), 'YYYY-MM-DD')`,
      total: sql<number>`count(*)::int`,
    })
    .from(articles)
    .where(gte(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`, since))
    .groupBy(sql`1`)
    .orderBy(sql`1`)

  const sentimentByVehicle = await db
    .select({
      vehicle: sources.name,
      positivo: sql<number>`count(*) filter (where ${articleAnalysis.sentiment} = 'positivo')::int`,
      neutro: sql<number>`count(*) filter (where ${articleAnalysis.sentiment} = 'neutro')::int`,
      negativo: sql<number>`count(*) filter (where ${articleAnalysis.sentiment} = 'negativo')::int`,
    })
    .from(articleAnalysis)
    .innerJoin(articles, eq(articleAnalysis.articleId, articles.id))
    .innerJoin(sources, eq(articles.sourceId, sources.id))
    .groupBy(sources.name)
    .orderBy(desc(sql`count(*)`))
    .limit(10)

  const topVehicles = await db
    .select({
      vehicle: sources.name,
      total: sql<number>`count(*)::int`,
    })
    .from(articles)
    .innerJoin(sources, eq(articles.sourceId, sources.id))
    .groupBy(sources.name)
    .orderBy(desc(sql`count(*)`))
    .limit(10)

  // Entidades: pessoas, organizações e cidades vindas do jsonb da análise
  const topEntities = await db.execute(sql`
    SELECT entity, kind, count(*)::int AS total FROM (
      SELECT jsonb_array_elements_text(people) AS entity, 'pessoa' AS kind FROM article_analysis
      UNION ALL
      SELECT jsonb_array_elements_text(organizations), 'organização' FROM article_analysis
      UNION ALL
      SELECT jsonb_array_elements_text(cities), 'cidade' FROM article_analysis
    ) e
    WHERE length(entity) > 1
    GROUP BY entity, kind
    ORDER BY total DESC
    LIMIT 15
  `)

  const regionRanking = await db
    .select({
      region: sources.region,
      total: sql<number>`count(*)::int`,
    })
    .from(articles)
    .innerJoin(sources, eq(articles.sourceId, sources.id))
    .groupBy(sources.region)
    .orderBy(desc(sql`count(*)`))

  const [{ n: totalArticles }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(articles)
  const [{ n: analyzed }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(articles)
    .where(eq(articles.analysisStatus, "analyzed"))
  const [{ n: pending }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(articles)
    .where(eq(articles.analysisStatus, "pending_analysis"))
  const [{ n: sourceCount }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(sources)
    .where(eq(sources.status, "active"))

  return {
    mentionsPerDay,
    sentimentByVehicle,
    topVehicles,
    topEntities: (topEntities.rows as Array<{ entity: string; kind: string; total: number }>) ?? [],
    regionRanking,
    totals: {
      articles: totalArticles,
      analyzed,
      pending,
      sources: sourceCount,
    },
  }
}

// Exportação CSV via Server Action (Route Handler é reservado ao /api/ingest);
// o cliente baixa o texto como Blob.
export async function exportArticlesCsv(): Promise<string> {
  await getUserId()
  const rows = await db
    .select({
      id: articles.id,
      title: articles.title,
      url: articles.url,
      domain: articles.domain,
      publishedAt: articles.publishedAt,
      sourceName: sources.name,
      region: sources.region,
      sentiment: articleAnalysis.sentiment,
      category: articleAnalysis.category,
      relevance: articleAnalysis.relevance,
      summary: articleAnalysis.summary,
    })
    .from(articles)
    .innerJoin(sources, eq(articles.sourceId, sources.id))
    .leftJoin(articleAnalysis, eq(articleAnalysis.articleId, articles.id))
    .orderBy(desc(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`))
    .limit(5000)

  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v)
    return `"${s.replace(/"/g, '""')}"`
  }
  const header = "id,titulo,url,dominio,publicado_em,veiculo,regiao,sentimento,categoria,relevancia,resumo"
  const lines = rows.map((r) =>
    [
      r.id,
      esc(r.title),
      esc(r.url),
      esc(r.domain),
      r.publishedAt?.toISOString() ?? "",
      esc(r.sourceName),
      esc(r.region),
      esc(r.sentiment ?? ""),
      esc(r.category ?? ""),
      r.relevance ?? "",
      esc(r.summary ?? ""),
    ].join(","),
  )
  return [header, ...lines].join("\n")
}
