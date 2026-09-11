import { CATEGORIES } from "@/lib/catalog"

export type EditorialQuality = {
  score: number
  label: "alta" | "média" | "baixa"
  reasons: string[]
  sourceTier: "referência" | "regional" | "social" | "agregador" | "desconhecida"
}

type ArticleLike = {
  title?: string | null
  snippet?: string | null
  domain?: string | null
  publishedAt?: Date | string | null
}

type SourceLike = {
  type?: string | null
  region?: string | null
  isColumnist?: boolean | null
}

const TRUSTED_REFERENCE_DOMAINS = new Set([
  "g1.globo.com",
  "nsctotal.com.br",
  "ndmais.com.br",
  "scc10.com.br",
  "ricmais.com.br",
  "scempauta.com.br",
  "ocp.news",
  "engeplus.com.br",
  "pagina3.com.br",
  "peperi.com.br",
  "ederluiz.com",
])

const AGGREGATOR_DOMAINS = new Set(["news.google.com", "msn.com"])
const SOCIAL_DOMAINS = new Set(["youtube.com", "bsky.app", "x.com", "twitter.com"])

export const SC_CITIES = [
  "Florianópolis",
  "Joinville",
  "Blumenau",
  "Chapecó",
  "Criciúma",
  "Itajaí",
  "São José",
  "Palhoça",
  "Lages",
  "Balneário Camboriú",
  "Brusque",
  "Tubarão",
  "Jaraguá do Sul",
  "Rio do Sul",
  "Concórdia",
  "Caçador",
  "São Miguel do Oeste",
  "Joaçaba",
  "Mafra",
  "Canoinhas",
  "Laguna",
  "Araranguá",
  "Içara",
  "Imbituba",
]

const TOPIC_KEYWORDS: Array<{ category: (typeof CATEGORIES)[number]; re: RegExp }> = [
  { category: "política", re: /\b(governo|prefeitura|alesc|deputad|vereador|elei[cç]|pol[ií]tic|secret[aá]ri[oa])\b/i },
  { category: "economia", re: /\b(economia|empresa|mercado|ind[uú]stria|com[eé]rcio|agroneg[oó]cio|porto|turismo|emprego|exporta[cç])\b/i },
  { category: "segurança", re: /\b(pol[ií]cia|crime|homic[ií]dio|pris[aã]o|bombeiros|seguran[cç]a|tr[aá]fico)\b/i },
  { category: "saúde", re: /\b(sa[uú]de|hospital|sus|vacina|m[eé]dic|dengue|upa)\b/i },
  { category: "educação", re: /\b(educa[cç][aã]o|escola|universidade|professor|estudante|creche)\b/i },
  { category: "clima/desastres", re: /\b(chuva|temporal|ciclone|alagamento|enchente|defesa civil|deslizamento)\b/i },
  { category: "infraestrutura", re: /\b(obra|rodovia|ponte|porto|aeroporto|mobilidade|saneamento|infraestrutura)\b/i },
  { category: "judiciário", re: /\b(justi[cç]a|tribunal|ju[ií]z|mp-sc|minist[eé]rio p[uú]blico|processo)\b/i },
]

function normalizeDomain(domain?: string | null) {
  return (domain ?? "").toLowerCase().replace(/^www\./, "")
}

function textOf(article: ArticleLike) {
  return `${article.title ?? ""} ${article.snippet ?? ""}`.replace(/\s+/g, " ").trim()
}

export function sourceTier(domain?: string | null): EditorialQuality["sourceTier"] {
  const d = normalizeDomain(domain)
  if (!d) return "desconhecida"
  if (TRUSTED_REFERENCE_DOMAINS.has(d)) return "referência"
  if (SOCIAL_DOMAINS.has(d)) return "social"
  if (AGGREGATOR_DOMAINS.has(d)) return "agregador"
  if (d.endsWith(".com.br") || d.endsWith(".news") || d.endsWith(".com")) return "regional"
  return "desconhecida"
}

export function detectCities(text: string): string[] {
  const lower = text.toLowerCase()
  return SC_CITIES.filter((city) => lower.includes(city.toLowerCase())).slice(0, 6)
}

export function detectCategory(text: string): (typeof CATEGORIES)[number] {
  for (const item of TOPIC_KEYWORDS) {
    if (item.re.test(text)) return item.category
  }
  return "economia"
}

export function editorialQuality(article: ArticleLike, source?: SourceLike): EditorialQuality {
  const text = textOf(article)
  const tier = sourceTier(article.domain)
  const reasons: string[] = []
  let score = 40

  if (tier === "referência") {
    score += 20
    reasons.push("veículo de referência")
  } else if (tier === "regional") {
    score += 12
    reasons.push("fonte regional")
  } else if (tier === "social") {
    score -= 8
    reasons.push("fonte social exige checagem")
  } else if (tier === "agregador") {
    score -= 12
    reasons.push("agregador, priorizar fonte original")
  }

  const cities = detectCities(text)
  if (cities.length > 0) {
    score += Math.min(16, 8 + cities.length * 2)
    reasons.push(`cita ${cities.slice(0, 2).join("/")}`)
  }
  if (/\bSC\b|Santa Catarina|catarinense/i.test(text)) {
    score += 10
    reasons.push("recorte Santa Catarina")
  }
  if (source?.region && source.region !== "estadual") {
    score += 4
    reasons.push("cobertura regionalizada")
  }
  if (source?.isColumnist) {
    score -= 4
    reasons.push("opinião/coluna")
  }

  const len = text.length
  if (len >= 180) {
    score += 8
    reasons.push("texto com contexto")
  } else if (len < 80) {
    score -= 8
    reasons.push("pouco contexto")
  }

  const publishedAt = article.publishedAt ? new Date(article.publishedAt) : null
  if (publishedAt && !Number.isNaN(publishedAt.getTime())) {
    const hours = (Date.now() - publishedAt.getTime()) / 36e5
    if (hours <= 24) {
      score += 10
      reasons.push("recente")
    } else if (hours <= 168) {
      score += 5
      reasons.push("semana atual")
    }
  }

  if (/promo[cç][aã]o|cupom|publicidade|patrocinad|black friday|oferta/i.test(text)) {
    score -= 18
    reasons.push("sinal comercial")
  }

  score = Math.max(0, Math.min(100, Math.round(score)))
  return {
    score,
    label: score >= 72 ? "alta" : score >= 52 ? "média" : "baixa",
    reasons: reasons.slice(0, 4),
    sourceTier: tier,
  }
}

export function relevanceFromEditorialQuality(baseRelevance: number, article: ArticleLike, source?: SourceLike) {
  const quality = editorialQuality(article, source)
  const editorialBoost = Math.round((quality.score - 50) / 12)
  return Math.max(0, Math.min(10, baseRelevance + editorialBoost))
}
