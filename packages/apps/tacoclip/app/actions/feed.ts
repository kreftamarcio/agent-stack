"use server"

import { and, desc, eq, gte, ilike, lte, or, sql, type SQL } from "drizzle-orm"
import { z } from "zod"
import { db } from "@/lib/db"
import { articles, articleAnalysis, sources } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { ensureSeeded } from "@/lib/ingest/run"

const FeedParamsSchema = z.object({
  q: z.string().max(200).optional(),
  sourceId: z.number().int().optional(),
  type: z.string().max(40).optional(),
  region: z.string().max(40).optional(),
  category: z.string().max(40).optional(),
  sentiment: z.enum(["positivo", "neutro", "negativo"]).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  onlyHighlights: z.boolean().optional(),
  page: z.number().int().min(0).default(0),
})
export type FeedParams = z.infer<typeof FeedParamsSchema>

export type FeedArticle = {
  id: number
  title: string
  url: string
  snippet: string | null
  publishedAt: string | null
  domain: string
  analysisStatus: string
  sourceName: string
  sourceType: string
  sourceRegion: string
  isColumnist: boolean
  sentiment: string | null
  sentimentScore: number | null
  summary: string | null
  category: string | null
  people: string[]
  organizations: string[]
  cities: string[]
  crossCitations: string[]
  relevance: number | null
}

const PAGE_SIZE = 50

function normalizeSearchQuery(q: string) {
  return q.replace(/\s+/g, " ").trim().slice(0, 200)
}

function searchTerms(q: string) {
  return normalizeSearchQuery(q)
    .split(/\s+/)
    .map((term) => term.trim())
    .filter((term) => term.length >= 2)
    .slice(0, 8)
}

function buildArticleSearchCondition(q: string): SQL | undefined {
  const query = normalizeSearchQuery(q)
  if (query.length < 2) return undefined
  const terms = searchTerms(query)
  const targets = [articles.title, articles.snippet, articles.domain, sources.name]
  const exact = or(...targets.map((column) => ilike(column, `%${query}%`)))
  const perTerm = terms
    .map((term) => or(...targets.map((column) => ilike(column, `%${term}%`))))
    .filter(Boolean) as SQL[]
  const tokenized = perTerm.length > 0 ? and(...perTerm) : undefined
  const fullText = sql`${articles}.search_vector @@ websearch_to_tsquery('portuguese', ${query})`
  const clauses = [fullText, exact, tokenized].filter(Boolean) as SQL[]

  return or(...clauses)
}

export async function getFeed(rawParams: FeedParams): Promise<{
  items: FeedArticle[]
  total: number
  pendingCount: number
}> {
  await getUserId()
  await ensureSeeded()
  const params = FeedParamsSchema.parse(rawParams)

  const conds: SQL[] = []
  if (params.q) {
    const search = buildArticleSearchCondition(params.q)
    if (search) conds.push(search)
  }
  if (params.sourceId) conds.push(eq(articles.sourceId, params.sourceId))
  if (params.type) conds.push(eq(sources.type, params.type))
  if (params.region) conds.push(eq(sources.region, params.region))
  if (params.category) conds.push(eq(articleAnalysis.category, params.category))
  if (params.sentiment) conds.push(eq(articleAnalysis.sentiment, params.sentiment))
  if (params.dateFrom) conds.push(gte(articles.publishedAt, new Date(params.dateFrom)))
  if (params.dateTo) {
    const to = new Date(params.dateTo)
    to.setHours(23, 59, 59, 999)
    conds.push(lte(articles.publishedAt, to))
  }
  if (params.onlyHighlights) conds.push(gte(articleAnalysis.relevance, 7))

  const where = conds.length > 0 ? and(...conds) : undefined

  const base = db
    .select({
      id: articles.id,
      title: articles.title,
      url: articles.url,
      snippet: articles.snippet,
      publishedAt: articles.publishedAt,
      domain: articles.domain,
      analysisStatus: articles.analysisStatus,
      sourceName: sources.name,
      sourceType: sources.type,
      sourceRegion: sources.region,
      isColumnist: sources.isColumnist,
      sentiment: articleAnalysis.sentiment,
      sentimentScore: articleAnalysis.sentimentScore,
      summary: articleAnalysis.summary,
      category: articleAnalysis.category,
      people: articleAnalysis.people,
      organizations: articleAnalysis.organizations,
      cities: articleAnalysis.cities,
      crossCitations: articleAnalysis.crossCitations,
      relevance: articleAnalysis.relevance,
    })
    .from(articles)
    .innerJoin(sources, eq(articles.sourceId, sources.id))
    .leftJoin(articleAnalysis, eq(articleAnalysis.articleId, articles.id))

  // Com busca ativa: relevância textual + qualidade editorial + recência.
  // Sem busca: highlights editoriais recentes sobem antes de menções rasas.
  const orderExpr = params.q
    ? desc(
        sql`ts_rank(${articles}.search_vector, websearch_to_tsquery('portuguese', ${normalizeSearchQuery(params.q)})) + (coalesce(${articleAnalysis.relevance}, 0) / 10.0) + (1.0 / (1 + extract(epoch from now() - coalesce(${articles.publishedAt}, ${articles.createdAt})) / 86400.0))`,
      )
    : desc(
        sql`(coalesce(${articleAnalysis.relevance}, 0) / 10.0) + (1.0 / (1 + extract(epoch from now() - coalesce(${articles.publishedAt}, ${articles.createdAt})) / 86400.0))`,
      )

  const rows = await (where ? base.where(where) : base)
    .orderBy(orderExpr)
    .limit(PAGE_SIZE)
    .offset(params.page * PAGE_SIZE)

  const countQuery = db
    .select({ n: sql<number>`count(*)::int` })
    .from(articles)
    .innerJoin(sources, eq(articles.sourceId, sources.id))
    .leftJoin(articleAnalysis, eq(articleAnalysis.articleId, articles.id))
  const [{ n: total }] = await (where ? countQuery.where(where) : countQuery)

  const [{ n: pendingCount }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(articles)
    .where(eq(articles.analysisStatus, "pending_analysis"))

  return {
    items: rows.map((r) => ({
      ...r,
      publishedAt: r.publishedAt?.toISOString() ?? null,
      people: (r.people as string[]) ?? [],
      organizations: (r.organizations as string[]) ?? [],
      cities: (r.cities as string[]) ?? [],
      crossCitations: (r.crossCitations as string[]) ?? [],
    })),
    total,
    pendingCount,
  }
}

export async function getSourceOptions(): Promise<
  Array<{ id: number; name: string; type: string; region: string }>
> {
  await getUserId()
  await ensureSeeded()
  return db
    .select({
      id: sources.id,
      name: sources.name,
      type: sources.type,
      region: sources.region,
    })
    .from(sources)
    .where(eq(sources.status, "active"))
    .orderBy(sources.name)
}
