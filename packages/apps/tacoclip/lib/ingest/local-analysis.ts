/**
 * Análise heurística local (sem LLM) — fallback quando Groq retorna 401/quota.
 * Não inventa fatos: deriva sentimento/categoria do texto do próprio artigo.
 */
import type { articles } from "@/lib/db/schema"
import { CATEGORIES } from "@/lib/catalog"
import {
  detectCategory,
  detectCities,
  editorialQuality,
  relevanceFromEditorialQuality,
} from "@/lib/ingest/editorial-quality"

type ArticleRow = typeof articles.$inferSelect
type Category = (typeof CATEGORIES)[number]

const POS =
  /\b(crescimento|vit[oó]ria|avan[cç]o|sucesso|positivo|aprovad|record|inaugur|melhor|celebra|conquista|expans[aã]o)\b/i
const NEG =
  /\b(crise|morte|assassin|trag[eé]dia|acusa|corrup|den[uú]ncia|queda|preju[ií]zo|fal[eê]ncia|desastre|protesto|viol[eê]ncia|pris[aã]o)\b/i


export type LocalAnalysis = {
  articleId: number
  sentiment: "positivo" | "neutro" | "negativo"
  sentimentScore: number
  summary: string
  category: Category
  people: string[]
  organizations: string[]
  cities: string[]
  crossCitations: string[]
  relevance: number
}

export function analyzeArticleLocal(a: ArticleRow): LocalAnalysis {
  const text = `${a.title ?? ""} ${a.snippet ?? ""}`
  let sentiment: LocalAnalysis["sentiment"] = "neutro"
  let sentimentScore = 0
  if (POS.test(text) && !NEG.test(text)) {
    sentiment = "positivo"
    sentimentScore = 0.45
  } else if (NEG.test(text) && !POS.test(text)) {
    sentiment = "negativo"
    sentimentScore = -0.45
  }

  const cities = detectCities(text)
  const quality = editorialQuality(a)

  const summaryBase = (a.snippet || a.title || "Sem resumo")
    .replace(/\s+/g, " ")
    .trim()
  const summaryPrefix = quality.label === "alta" ? "Alta relevância: " : ""
  const summary = `${summaryPrefix}${summaryBase}`.slice(0, 130)

  let relevance = 4
  if (cities.length) relevance += 2
  if (/\bSC\b|Santa Catarina/i.test(text)) relevance += 2
  relevance = relevanceFromEditorialQuality(Math.min(10, relevance), a)

  return {
    articleId: a.id,
    sentiment,
    sentimentScore,
    summary,
    category: detectCategory(text) as Category,
    people: [],
    organizations: [],
    cities,
    crossCitations: quality.reasons,
    relevance,
  }
}

export function analyzeBatchLocal(batch: ArticleRow[]): LocalAnalysis[] {
  return batch.map(analyzeArticleLocal)
}
