import { generateText } from "ai"
import { z } from "zod"
import { and, desc, eq, gte, ilike, or, sql, type SQL } from "drizzle-orm"
import { db } from "@/lib/db"
import { articles, articleAnalysis, sources } from "@/lib/db/schema"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { CATALOG } from "@/lib/catalog"
import {
  fetchBluesky,
  fetchGdelt,
  fetchGoogleNews13,
  fetchGoogleNewsQuery,
  fetchRichNews,
  fetchTwitterSearch,
  fetchYouTube,
  type RawArticle,
} from "@/lib/ingest/adapters"
import { getAnalyzeModel, getAnalyzeModelId } from "@/lib/ai/groq"
import { editorialQuality } from "@/lib/ingest/editorial-quality"
import { isOpsAuthorized } from "@/lib/auth/ops"

export const maxDuration = 60

// Schema tolerante (.catch) — Groq nao suporta json_schema do generateObject
const SearchAnalysisSchema = z.object({
  keywords: z.array(z.string()).catch([]),
  intent: z.enum(["news", "analysis", "opinion", "data", "investigation"]).catch("news"),
  regions: z.array(z.string()).catch([]),
  topics: z.array(z.string()).catch([]),
  sentiments: z.array(z.enum(["positivo", "neutro", "negativo"])).catch([]),
  dateRangeHint: z.enum(["today", "week", "month", "all"]).catch("all"),
})

/** Parse tolerante da resposta do LLM (cerca markdown, coerção). */
function parseSearchAnalysis(text: string): z.infer<typeof SearchAnalysisSchema> {
  try {
    let t = text.trim()
    const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/)
    if (fence?.[1]) t = fence[1].trim()
    const start = t.indexOf("{")
    const end = t.lastIndexOf("}")
    if (start === -1 || end <= start) throw new Error("sem JSON")
    return SearchAnalysisSchema.parse(JSON.parse(t.slice(start, end + 1)))
  } catch {
    return { keywords: [], intent: "news", regions: [], topics: [], sentiments: [], dateRangeHint: "all" }
  }
}

type SearchResult = {
  id: string
  title: string
  url: string
  snippet: string | null
  publishedAt: string | null
  domain: string
  sourceName: string | null
  sourceRegion: string | null
  sentiment: string | null
  sentimentScore: number | null
  summary: string | null
  category: string | null
  relevance: number | null
  searchScore: number
  editorialQuality: number
  qualityLabel: "alta" | "média" | "baixa"
  qualityReasons: string[]
  sourceTier: "referência" | "regional" | "social" | "agregador" | "desconhecida"
  source:
    | "database"
    | "google-news"
    | "google-news13"
    | "rich-news"
    | "gdelt"
    | "youtube"
    | "twitter"
    | "bluesky"
}

function withQuality(
  result: Omit<
    SearchResult,
    "editorialQuality" | "qualityLabel" | "qualityReasons" | "sourceTier"
  >,
): SearchResult {
  const quality = editorialQuality({
    title: result.title,
    snippet: result.snippet,
    domain: result.domain,
    publishedAt: result.publishedAt,
  }, {
    region: result.sourceRegion,
  })
  return {
    ...result,
    editorialQuality: quality.score,
    qualityLabel: quality.label,
    qualityReasons: quality.reasons,
    sourceTier: quality.sourceTier,
  }
}

const SC_HINT_RE = /Santa Catarina|\bSC\b|Florianópolis|Florianopolis|Joinville|Blumenau|Chapecó|Chapeco|Criciúma|Criciuma|Itajaí|Itajai|Balneário Camboriú|Balneario Camboriu|São José|Sao Jose/i

const CITY_REGION_HINTS: Record<string, string> = {
  florianópolis: "grande-fpolis",
  florianopolis: "grande-fpolis",
  palhoça: "grande-fpolis",
  palhoca: "grande-fpolis",
  "são josé": "grande-fpolis",
  "sao jose": "grande-fpolis",
  joinville: "norte",
  "jaraguá do sul": "norte",
  "jaragua do sul": "norte",
  blumenau: "vale",
  itajaí: "vale",
  itajai: "vale",
  "balneário camboriú": "vale",
  "balneario camboriu": "vale",
  brusque: "vale",
  criciúma: "sul",
  criciuma: "sul",
  tubarão: "sul",
  tubarao: "sul",
  chapecó: "oeste",
  chapeco: "oeste",
  lages: "serra",
}

function normalizeQuery(query: string) {
  return query.replace(/\s+/g, " ").trim().slice(0, 200)
}

function normalizeForMatch(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
}

function detectRegionHint(query: string): string | null {
  const normalized = normalizeForMatch(query)
  for (const [city, region] of Object.entries(CITY_REGION_HINTS)) {
    if (normalized.includes(normalizeForMatch(city))) return region
  }
  return null
}

function buildJournalisticQueries(query: string): string[] {
  const q = normalizeQuery(query)
  const variants = [q]
  if (!SC_HINT_RE.test(q)) variants.push(`${q} "Santa Catarina"`)
  const terms = q.split(/\s+/).map((t) => t.replace(/[\u201C\u201D"]/g, "").trim()).filter((t) => t.length >= 3)
  if (terms.length > 1) {
    variants.push(`"${q.replace(/[\u201C\u201D"]/g, "")}"`)
    // variante OR removida: inundava a busca com ruído (ex.: Bugio OR Casa OR Cultura)
  }
  variants.push(`${q} notícia`)
  variants.push(`${q} reportagem`)
  return Array.from(new Set(variants)).slice(0, 6)
}

function pickSiteSearchDomains(query: string): string[] {
  const hintedRegion = detectRegionHint(query)
  const preferred = CATALOG.filter((source) => source.domain && source.type !== "unsupported" && (source.region === "estadual" || !hintedRegion || source.region === hintedRegion)).map((source) => source.domain!)
  return Array.from(new Set(preferred)).slice(0, 10)
}

function normalizeUrl(url: string) {
  try {
    const u = new URL(url)
    u.hash = ""
    for (const p of ["utm_source","utm_medium","utm_campaign","utm_term","utm_content"]) u.searchParams.delete(p)
    return u.toString()
  } catch { return url }
}

function queryTerms(query: string) {
  return normalizeQuery(query).split(/\s+/).map((t) => t.trim()).filter((t) => t.length >= 2).slice(0, 8)
}

function buildDbSearchCondition(query: string): SQL | undefined {
  const q = normalizeQuery(query)
  if (q.length < 2) return undefined
  const terms = queryTerms(q)
  const textTargets = [articles.title, articles.snippet, articles.domain, sources.name]
  const exact = or(...textTargets.map((column) => ilike(column, `%${q}%`)))
  const perTerm = terms.map((term) => or(...textTargets.map((column) => ilike(column, `%${term}%`)))).filter(Boolean) as SQL[]
  const termMatch = perTerm.length > 0 ? and(...perTerm) : undefined
  const fullText = sql`${articles}.search_vector @@ websearch_to_tsquery('portuguese', ${q})`
  return or(...[fullText, exact, termMatch].filter(Boolean) as SQL[])
}

function addArticleResult(results: SearchResult[], seen: Set<string>, article: RawArticle, source: Exclude<SearchResult["source"], "database">, searchScore: number, sourceName: string | null = null) {
  const key = normalizeUrl(article.url)
  if (seen.has(key)) return
  seen.add(key)
  results.push(withQuality({ id: article.url, title: article.title, url: article.url, snippet: article.snippet, publishedAt: article.publishedAt?.toISOString() ?? null, domain: article.domain, sourceName, sourceRegion: null, sentiment: null, sentimentScore: null, summary: null, category: null, relevance: null, searchScore, source }))
}

/**
 * Gate determinístico de âncora: resultado ao vivo só é relevante se contiver
 * TODOS os termos significativos da busca no título+snippet (sem acento).
 * Mata o ruído de queries site:dominio (Google News devolve notícias gerais
 * do site quando não acha o termo). 0 tokens — filosofia do funil na busca.
 */
function matchesQueryAnchors(row: { title: string; snippet: string | null }, query: string): boolean {
  const text = normalizeForMatch(`${row.title} ${row.snippet ?? ""}`)
  const terms = queryTerms(query).map(normalizeForMatch).filter((t) => t.length >= 3)
  if (terms.length === 0) return true
  return terms.every((t) => text.includes(t))
}

async function withTimeout<T>(label: string, promise: Promise<T>, ms = 8000): Promise<T> {
  return Promise.race([promise, new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`${label} timeout`)), ms))])
}

async function searchMultipleSources(query: string): Promise<SearchResult[]> {
  const results: SearchResult[] = []
  const seen = new Set<string>()
  try {
    const dbResults = await db.select({ id: articles.id, title: articles.title, url: articles.url, snippet: articles.snippet, publishedAt: articles.publishedAt, domain: articles.domain, sourceName: sources.name, sourceRegion: sources.region, sentiment: articleAnalysis.sentiment, sentimentScore: articleAnalysis.sentimentScore, summary: articleAnalysis.summary, category: articleAnalysis.category, relevance: articleAnalysis.relevance }).from(articles).innerJoin(sources, eq(articles.sourceId, sources.id)).leftJoin(articleAnalysis, eq(articleAnalysis.articleId, articles.id)).where(buildDbSearchCondition(query)).orderBy(desc(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`)).limit(40)
    for (const row of dbResults) {
      const key = normalizeUrl(row.url)
      if (!seen.has(key)) { seen.add(key); results.push(withQuality({ id: String(row.id), title: row.title, url: row.url, snippet: row.snippet, publishedAt: row.publishedAt?.toISOString() ?? null, domain: row.domain, sourceName: row.sourceName, sourceRegion: row.sourceRegion, sentiment: row.sentiment, sentimentScore: row.sentimentScore, summary: row.summary, category: row.category, relevance: row.relevance, searchScore: 0, source: "database" })) }
    }
  } catch (e) { console.error("[Search] DB error:", e) }

  const journalisticQueries = buildJournalisticQueries(query)
  const primaryQuery = journalisticQueries[0] ?? normalizeQuery(query)
  const siteSearchDomains = pickSiteSearchDomains(primaryQuery)
  const liveSearches: Array<{ label: string; source: Exclude<SearchResult["source"], "database">; score: number; sourceName?: string | null; run: () => Promise<RawArticle[]> }> = [
    ...journalisticQueries.map((q) => ({ label: `Google News RSS: ${q}`, source: "google-news" as const, score: q === primaryQuery ? 1.2 : 1.0, run: () => fetchGoogleNewsQuery(q) })),
    ...journalisticQueries.slice(0, 3).map((q) => ({ label: `GDELT: ${q}`, source: "gdelt" as const, score: q === primaryQuery ? 0.95 : 0.85, run: () => fetchGdelt(q) })),
    ...siteSearchDomains.map((domain) => ({ label: `Google News site:${domain}`, source: "google-news" as const, score: 1.15, sourceName: domain, run: () => fetchGoogleNewsQuery(`${primaryQuery} site:${domain}`) })),
    { label: "Google News 13 search", source: "google-news13", score: 1.1, run: () => fetchGoogleNews13(primaryQuery) },
    { label: "Google News 13 latest", source: "google-news13", score: 0.9, run: () => fetchGoogleNews13("latest", { mode: "latest", lr: "pt-BR" }) },
    { label: "Rich News", source: "rich-news", score: 1.0, run: () => fetchRichNews(primaryQuery) },
    { label: "Bluesky", source: "bluesky", score: 0.65, sourceName: "Bluesky", run: () => fetchBluesky(primaryQuery) },
    { label: "X/Twitter", source: "twitter", score: 0.65, sourceName: "X/Twitter", run: () => fetchTwitterSearch(primaryQuery) },
  ]
  if (process.env.YOUTUBE_API_KEY) { liveSearches.push({ label: "YouTube", source: "youtube", score: 0.7, sourceName: "YouTube", run: () => fetchYouTube(primaryQuery) }) }

  const liveResults = await Promise.allSettled(liveSearches.map((src) => withTimeout(src.label, src.run()).then((articles) => ({ ...src, articles }))))
  for (const result of liveResults) {
    if (result.status === "rejected") { console.error("[Search] live source error:", result.reason); continue }
    for (const article of result.value.articles.slice(0, 30)) { addArticleResult(results, seen, article, result.value.source, result.value.score, result.value.sourceName ?? null) }
  }
  return results
}

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user && !isOpsAuthorized(req)) { return Response.json({ error: "Unauthorized" }, { status: 401 }) }
    const { query, limit = 30, page = 0, filters = {} } = await req.json()
    if (!query || typeof query !== "string" || query.trim().length < 2) { return Response.json({ error: "Query must be at least 2 characters" }, { status: 400 }) }

    const rawResults = await searchMultipleSources(query)

    // Gate de âncora: banco local sempre passa (já casou na query SQL);
    // resultado ao vivo precisa conter os termos do cliente no texto.
    const allResults = rawResults.filter(
      (r) => r.source === "database" || matchesQueryAnchors(r, query),
    )
    const discardedNoise = rawResults.length - allResults.length

    let analysis: z.infer<typeof SearchAnalysisSchema> = {
      keywords: query.split(/\s+/).slice(0, 3), intent: "news", regions: [], topics: [], sentiments: [], dateRangeHint: "all",
    }
    try {
      const { text } = await Promise.race([
        generateText({
          model: getAnalyzeModel(),
          system: 'Analista de buscas de notícias de SC. Responda APENAS JSON: {"keywords":string[],"intent":"news"|"analysis"|"opinion"|"data"|"investigation","regions":string[],"topics":string[],"sentiments":("positivo"|"neutro"|"negativo")[],"dateRangeHint":"today"|"week"|"month"|"all"}',
          prompt: `Analise: "${query.substring(0, 200)}"`,
          maxOutputTokens: 200,
          providerOptions: { groq: { responseFormat: { type: "json_object" } } },
        }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 3000)),
      ])
      const parsed = parseSearchAnalysis(text)
      analysis = { ...parsed, keywords: parsed.keywords.length > 0 ? parsed.keywords : query.split(/\s+/).slice(0, 3) }
    } catch (e) { console.error("[Search] Analysis timeout/error, using defaults:", e) }

    const reranked = allResults.map((row) => {
      let score = row.searchScore + 1
      score += row.editorialQuality / 35
      if (row.qualityLabel === "alta") score += 0.7
      if (row.qualityLabel === "baixa") score -= 0.6
      if (row.sourceTier === "referência") score += 0.5
      if (row.sourceTier === "agregador") score -= 0.7
      if (row.sourceTier === "social") score -= 0.3
      if (row.source === "database" && row.relevance && row.relevance >= 7) score += 0.7
      if (row.source === "database") score += 0.4
      if (analysis.sentiments.length > 0 && row.sentiment && analysis.sentiments.includes(row.sentiment as "positivo" | "neutro" | "negativo")) score += 0.3
      if (row.publishedAt) {
        const hours = (Date.now() - new Date(row.publishedAt).getTime()) / 36e5
        if (hours < 24) score += 0.4; else if (hours < 168) score += 0.2
      }
      return { ...row, searchScore: score }
    }).sort((a, b) => b.searchScore - a.searchScore).slice(page * limit, (page + 1) * limit)

    return Response.json({
      items: reranked, total: allResults.length, discardedNoise,
      analysis: { keywords: analysis.keywords, intent: analysis.intent, regions: analysis.regions, topics: analysis.topics },
      page, limit,
      sources: { database: allResults.filter((r) => r.source === "database").length, "google-news": allResults.filter((r) => r.source === "google-news").length, "google-news13": allResults.filter((r) => r.source === "google-news13").length, "rich-news": allResults.filter((r) => r.source === "rich-news").length, gdelt: allResults.filter((r) => r.source === "gdelt").length, youtube: allResults.filter((r) => r.source === "youtube").length, twitter: allResults.filter((r) => r.source === "twitter").length, bluesky: allResults.filter((r) => r.source === "bluesky").length },
    })
  } catch (error) { console.error("[Search API] Error:", error); return Response.json({ error: "Failed to process search" }, { status: 500 }) }
}

export async function GET(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user && !isOpsAuthorized(req)) { return Response.json({ error: "Unauthorized" }, { status: 401 }) }
    const { searchParams } = new URL(req.url)
    const q = searchParams.get("q")?.trim().substring(0, 100)
    const limit = parseInt(searchParams.get("limit") ?? "30")
    const page = parseInt(searchParams.get("page") ?? "0")
    if (q && q.length >= 2) {
      try {
        const body = { query: q, limit, page, filters: {} }
        const mockReq = new Request(req.url, { method: "POST", headers: req.headers, body: JSON.stringify(body) })
        return POST(mockReq)
      } catch { return Response.json({ suggestions: [] }) }
    }
    if (!q || q.length < 2) { return Response.json({ suggestions: [] }) }
    const suggestions = await db.execute(sql`SELECT DISTINCT substring(title, 1, 80) as suggestion, COUNT(*) as freq FROM articles WHERE title ILIKE ${`%${q}%`} GROUP BY substring(title, 1, 80) ORDER BY freq DESC LIMIT 10`)
    return Response.json({ suggestions: (suggestions.rows as Array<{ suggestion: string; freq: number }>).map((row) => row.suggestion).slice(0, 8) })
  } catch (error) { console.error("[Search Suggestions] Error:", error); return Response.json({ suggestions: [] }) }
}
