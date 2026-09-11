import { XMLParser } from "fast-xml-parser"
import { z } from "zod"

// Tipo único Article validado com Zod — tudo server-side (Seção 4.11)
export const RawArticleSchema = z.object({
  title: z.string().min(3),
  url: z.string().url(),
  snippet: z.string().nullable(),
  publishedAt: z.date().nullable(),
  domain: z.string().min(3),
})
export type RawArticle = z.infer<typeof RawArticleSchema>

const parser = new XMLParser({ ignoreAttributes: false })

// IMPORTANTE: o AbortSignal precisa ser criado POR REQUISIÇÃO — um sinal em
// nível de módulo começa a contar na carga do módulo e já estaria expirado.
// Timeout de 10s: fontes lentas não devem atrasar o pipeline inteiro.
function fetchOpts(): RequestInit {
  return {
    headers: { "user-agent": "TACOCLIP/1.0 (monitor de imprensa de SC)" },
    signal: AbortSignal.timeout(10000),
  }
}

const HTML_ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&ndash;": "\u2013",
  "&mdash;": "\u2014",
  "&hellip;": "\u2026",
}

function stripHtml(s: string): string {
  return s
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&[a-zA-Z]+;|&#\d+;/g, (m) => HTML_ENTITIES[m] ?? " ")
    .replace(/\s+/g, " ")
    .trim()
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return ""
  }
}

function parseRssItems(xml: string): RawArticle[] {
  const doc = parser.parse(xml)
  const channel = doc?.rss?.channel ?? doc?.feed
  if (!channel) return []
  let items = channel.item ?? channel.entry ?? []
  if (!Array.isArray(items)) items = [items]

  const out: RawArticle[] = []
  for (const item of items) {
    const title = stripHtml(String(item.title?.["#text"] ?? item.title ?? ""))
    let link = ""
    if (typeof item.link === "string") link = item.link
    else if (item.link?.["@_href"]) link = item.link["@_href"]
    else if (Array.isArray(item.link)) link = item.link[0]?.["@_href"] ?? ""
    const desc = item.description ?? item.summary ?? null
    const pub = item.pubDate ?? item.published ?? item.updated ?? null

    // Google News: o título vem como "Manchete - Veículo" e a descrição
    // repete o título com HTML; o domínio real vem em <source url="...">
    let domain = hostnameOf(link)
    const sourceUrl = item.source?.["@_url"]
    if (sourceUrl && domain === "news.google.com") domain = hostnameOf(sourceUrl)

    const parsed = RawArticleSchema.safeParse({
      title,
      url: link,
      snippet: desc ? stripHtml(String(desc)).slice(0, 400) : null,
      publishedAt: pub ? safeDate(String(pub)) : null,
      domain: domain || hostnameOf(link),
    })
    if (parsed.success) out.push(parsed.data)
  }
  return out
}

function safeDate(s: string): Date | null {
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? null : d
}

// ── Adaptadores por TIPO (nunca por veículo) ────────────────────────────────

export async function fetchRss(feedUrl: string): Promise<RawArticle[]> {
  const res = await fetch(feedUrl, fetchOpts())
  if (!res.ok) throw new Error(`RSS ${res.status} em ${feedUrl}`)
  const items = parseRssItems(await res.text())
  // Fallback: se o feed retornou vazio, tenta URLs alternativas comuns
  if (items.length === 0) {
    const base = feedUrl.replace(/\/(feed|rss2?|atom)(\/.*)?$/, "")
    const candidates = [`${base}/feed`, `${base}/rss.xml`, `${base}/feed.xml`].filter(
      (u) => u !== feedUrl,
    )
    for (const alt of candidates) {
      try {
        const r = await fetch(alt, fetchOpts())
        if (!r.ok) continue
        const alt_items = parseRssItems(await r.text())
        if (alt_items.length > 0) return alt_items
      } catch {
        // ignora candidato inválido
      }
    }
  }
  return items
}

const GNEWS_SUFFIX = "hl=pt-BR&gl=BR&ceid=BR:pt-419"

export async function fetchGoogleNewsSite(domain: string): Promise<RawArticle[]> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(`site:${domain}`)}&${GNEWS_SUFFIX}`
  return fetchRss(url)
}

export async function fetchGoogleNewsQuery(query: string): Promise<RawArticle[]> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&${GNEWS_SUFFIX}`
  return fetchRss(url)
}

export async function fetchGdelt(query: string): Promise<RawArticle[]> {
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}&mode=artlist&format=json&maxrecords=200&sort=datedesc&sourcelang=portuguese%20OR%20english`
  // GDELT é lento sob rajada (recomenda ~1 req/5s por IP): timeout maior que o
  // padrão de 10s. Medido em produção: 10s gerou 53 timeouts nos 44 monitores.
  const res = await fetch(url, {
    headers: { "user-agent": "TACOCLIP/1.0 (monitor de imprensa de SC)" },
    signal: AbortSignal.timeout(25000),
  })
  if (!res.ok) throw new Error(`GDELT ${res.status}`)
  const text = await res.text()
  let data: { articles?: Array<Record<string, string>> }
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(`GDELT retornou resposta não-JSON: ${text.slice(0, 120)}`)
  }
  const out: RawArticle[] = []
  for (const a of data.articles ?? []) {
    const parsed = RawArticleSchema.safeParse({
      title: a.title ?? "",
      url: a.url ?? "",
      snippet: null,
      publishedAt: a.seendate ? parseGdeltDate(a.seendate) : null,
      domain: a.domain ?? hostnameOf(a.url ?? ""),
    })
    if (parsed.success) out.push(parsed.data)
  }
  return out
}

function parseGdeltDate(s: string): Date | null {
  // formato: 20260709T120000Z
  const m = s.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z?$/)
  if (!m) return safeDate(s)
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]))
}

export async function fetchYouTube(query: string): Promise<RawArticle[]> {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) {
    // YouTube API é opcional — retorna vazio em vez de erro
    return []
  }
  try {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&order=date&maxResults=50&regionCode=BR&relevanceLanguage=pt&q=${encodeURIComponent(query)}&key=${key}`
    const res = await fetch(url, fetchOpts())
    if (!res.ok) {
      console.error(`[YouTube] API retornou ${res.status}`)
      return []
    }
    const data = (await res.json()) as {
      items?: Array<{
        id?: { videoId?: string }
        snippet?: { title?: string; description?: string; publishedAt?: string; channelTitle?: string }
      }>
    }
    const out: RawArticle[] = []
    for (const item of data.items ?? []) {
      const vid = item.id?.videoId
      if (!vid) continue
      const parsed = RawArticleSchema.safeParse({
        title: `${item.snippet?.title ?? ""} — ${item.snippet?.channelTitle ?? "YouTube"}`,
        url: `https://www.youtube.com/watch?v=${vid}`,
        snippet: item.snippet?.description?.slice(0, 400) ?? null,
        publishedAt: item.snippet?.publishedAt ? safeDate(item.snippet.publishedAt) : null,
        domain: "youtube.com",
      })
      if (parsed.success) out.push(parsed.data)
    }
    return out
  } catch (e) {
    console.error(`[YouTube] Erro na requisição:`, e)
    return []
  }
}

/**
 * RapidAPI google-news13 — notícias autenticadas (complementa RSS Google News).
 * Env: RAPIDAPI_KEY
 * Host: google-news13.p.rapidapi.com
 *
 * mode:
 *  - "search"  → GET /search?keyword=&lr=pt-BR  (query = keyword)
 *  - "latest"  → GET /latest?lr=pt-BR
 *  - "business"→ GET /business?lr=pt-BR
 *  - "technology" etc.
 */
export async function fetchGoogleNews13(
  query: string,
  opts?: { mode?: "search" | "latest" | "business" | "technology" | "world"; lr?: string },
): Promise<RawArticle[]> {
  const key = process.env.RAPIDAPI_KEY
  if (!key) {
    console.warn("[google-news13] RAPIDAPI_KEY ausente — skip")
    return []
  }

  const host = process.env.RAPIDAPI_GNEWS13_HOST || "google-news13.p.rapidapi.com"
  const lr = opts?.lr || "pt-BR"
  const mode = opts?.mode || "search"

  let path: string
  if (mode === "search") {
    path = `/search?keyword=${encodeURIComponent(query)}&lr=${encodeURIComponent(lr)}`
  } else {
    path = `/${mode}?lr=${encodeURIComponent(lr)}`
  }

  const res = await fetch(`https://${host}${path}`, {
    method: "GET",
    headers: {
      "x-rapidapi-key": key,
      "x-rapidapi-host": host,
      "Content-Type": "application/json",
      "user-agent": "TACOCLIP/1.0 (monitor de imprensa de SC)",
    },
    signal: AbortSignal.timeout(15000),
  })

  if (res.status === 429) {
    console.warn("[google-news13] rate limit 429 — skip")
    return []
  }
  if (!res.ok) throw new Error(`google-news13 HTTP ${res.status}`)

  const data = (await res.json()) as {
    items?: Array<Record<string, unknown>>
    news?: Array<Record<string, unknown>>
    count?: number
    status?: string
  }

  // Schema A: google-news13 → items/subnews
  // Schema B: rich news API → { count, news: [{ title, url, date, text, publisher }] }
  return parseNewsApiPayload(data)
}

/** Parse unificado de payloads de notícia RapidAPI (só campos reais). */
export function parseNewsApiPayload(data: {
  items?: Array<Record<string, unknown>>
  news?: Array<Record<string, unknown>>
  articles?: Array<Record<string, unknown>>
  data?: Array<Record<string, unknown>>
}): RawArticle[] {
  const out: RawArticle[] = []
  const seen = new Set<string>()

  function pushItem(item: Record<string, unknown>, publisherHint?: string) {
    const title = String(item.title || "").trim()
    // skip cloudflare interstitial
    if (/^just a moment/i.test(title)) return

    const newsUrl = String(item.newsUrl || item.link || item.url || "").trim()
    if (!title || !newsUrl || !newsUrl.startsWith("http")) return
    if (seen.has(newsUrl)) return
    seen.add(newsUrl)

    let publishedAt: Date | null = null
    const ts = item.timestamp
    if (typeof ts === "string" && /^\d+$/.test(ts)) {
      const n = Number(ts)
      publishedAt = new Date(n > 1e12 ? n : n * 1000)
      if (Number.isNaN(publishedAt.getTime())) publishedAt = null
    }
    if (!publishedAt && item.date) {
      const d = new Date(String(item.date))
      if (!Number.isNaN(d.getTime())) publishedAt = d
    }

    // Prefer short_description / text (schema rico) over snippet
    const rawSnippet =
      item.short_description || item.snippet || item.text || item.description || null
    const snippet = rawSnippet
      ? stripHtml(String(rawSnippet)).slice(0, 500)
      : null

    let publisher = publisherHint || ""
    const pub = item.publisher
    if (typeof pub === "string") publisher = pub
    else if (pub && typeof pub === "object") {
      const p = pub as Record<string, unknown>
      publisher = String(p.title || p.name || "")
    }

    const domain = hostnameOf(newsUrl) || "news.google.com"

    const parsed = RawArticleSchema.safeParse({
      title: publisher ? `${title} — ${publisher}` : title,
      url: newsUrl,
      snippet,
      publishedAt,
      domain,
    })
    if (parsed.success) out.push(parsed.data)
  }

  // Schema B: { count, news: [...] } — texto completo + top_image + publisher
  for (const item of data.news ?? []) {
    pushItem(item)
  }

  // Schema genérico articles[] / data[]
  for (const item of data.articles ?? []) {
    pushItem(item)
  }
  for (const item of data.data ?? []) {
    // real-time-news-data etc.
    if (item.article_title && !item.title) item.title = item.article_title
    if (item.link && !item.url) item.url = item.link
    pushItem(item)
  }

  // Schema A: items + subnews
  for (const item of data.items ?? []) {
    const sub = item.subnews
    if (Array.isArray(sub) && sub.length) {
      const pub = String(item.publisher || "")
      for (const s of sub) {
        if (s && typeof s === "object") {
          pushItem(s as Record<string, unknown>, pub)
        }
      }
      if (item.newsUrl || item.title) pushItem(item)
    } else {
      pushItem(item)
    }
  }

  return out
}

/**
 * RapidAPI rich news — formato { count, news[] } com texto completo.
 * Host configurável (ex.: real-time-news-data / outro assinado no playground).
 * Env: RAPIDAPI_RICHNEWS_HOST, RAPIDAPI_RICHNEWS_PATH (default /search)
 */
export async function fetchRichNews(
  query: string,
  opts?: { path?: string; country?: string; lang?: string },
): Promise<RawArticle[]> {
  const key = process.env.RAPIDAPI_KEY
  const host = process.env.RAPIDAPI_RICHNEWS_HOST
  if (!key || !host) {
    console.warn("[rich-news] RAPIDAPI_RICHNEWS_HOST ou KEY ausente — skip")
    return []
  }

  const basePath = opts?.path || process.env.RAPIDAPI_RICHNEWS_PATH || "/search"
  const lang = opts?.lang || "pt"
  const country = opts?.country || "BR"

  // monta query string flexível (APIs variam: q | query | keyword)
  const qs = new URLSearchParams({
    query,
    q: query,
    keyword: query,
    lang,
    language: lang,
    country,
    limit: "15",
  })
  const path = `${basePath.startsWith("/") ? basePath : `/${basePath}`}?${qs}`

  const res = await fetch(`https://${host}${path}`, {
    method: "GET",
    headers: {
      "x-rapidapi-key": key,
      "x-rapidapi-host": host,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(20000),
  })

  if (res.status === 429) {
    console.warn("[rich-news] rate limit — skip")
    return []
  }
  if (!res.ok) throw new Error(`rich-news HTTP ${res.status}`)

  const data = (await res.json()) as {
    items?: Array<Record<string, unknown>>
    news?: Array<Record<string, unknown>>
    articles?: Array<Record<string, unknown>>
  }
  return parseNewsApiPayload(data)
}

/**
 * X / Twitter via RapidAPI:
 *  - twitter-api47: search por query
 *  - twitter-x: timeline por user_id (query "user_id:44196397")
 */
export async function fetchTwitterSearch(query: string): Promise<RawArticle[]> {
  const {
    twitterSearch,
    isTwitterApiConfigured,
    twitterXUserTweetsAndReplies,
    parseTwitterXTimeline,
  } = await import("@/lib/twitter/client")
  if (!isTwitterApiConfigured()) {
    console.warn("[twitter] RAPIDAPI_KEY ausente — skip")
    return []
  }

  const out: RawArticle[] = []
  const q = query.trim()

  // user_id:123 → host twitter-x (tweets + replies)
  const uidMatch = q.match(/^user_id:(\d+)$/i)
  if (uidMatch) {
    const r = await twitterXUserTweetsAndReplies(uidMatch[1]!, { limit: 20 })
    if (!r.ok) {
      console.warn("[twitter-x] falha:", r.error || r.status)
      return []
    }
    for (const tw of parseTwitterXTimeline(r.data)) {
      const parsed = RawArticleSchema.safeParse({
        title: `${tw.text.slice(0, 120)}${tw.text.length > 120 ? "…" : ""} — @${tw.username}`,
        url: tw.url,
        snippet: tw.text.slice(0, 400),
        publishedAt: tw.createdAt ? safeDate(tw.createdAt) : null,
        domain: "x.com",
      })
      if (parsed.success) out.push(parsed.data)
    }
    return out
  }

  // search livre → host api47
  const r = await twitterSearch(q, { count: 25, type: "Latest" })
  if (!r.ok || !r.data) {
    console.warn("[twitter-api47] falha:", r.error || r.status)
    return []
  }
  const raw = r.data as { data?: unknown[] } | unknown[]
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as { data?: unknown[] }).data)
      ? (raw as { data: unknown[] }).data
      : []

  for (const item of list) {
    const t = item as Record<string, unknown>
    const text = String(t.text || t.full_text || t.content || "").trim()
    if (!text || text.length < 8) continue
    const id = String(t.id || t.id_str || t.conversationId || "")
    const author =
      (t.author as { username?: string; name?: string } | undefined) ||
      (t.user as { username?: string; screen_name?: string } | undefined)
    const username =
      author?.username ||
      (author as { screen_name?: string } | undefined)?.screen_name ||
      "x"
    const url =
      typeof t.url === "string" && t.url.startsWith("http")
        ? t.url
        : id
          ? `https://x.com/${username}/status/${id}`
          : `https://x.com/search?q=${encodeURIComponent(text.slice(0, 40))}`
    const published =
      typeof t.createdAt === "string"
        ? safeDate(t.createdAt)
        : typeof t.created_at === "string"
          ? safeDate(t.created_at)
          : null
    const parsed = RawArticleSchema.safeParse({
      title: `${text.slice(0, 120)}${text.length > 120 ? "…" : ""} — @${username}`,
      url,
      snippet: text.slice(0, 400),
      publishedAt: published,
      domain: "x.com",
    })
    if (parsed.success) out.push(parsed.data)
  }
  return out
}

export async function fetchBluesky(query: string): Promise<RawArticle[]> {
  const url = `https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=${encodeURIComponent(query)}&limit=100&lang=pt&sort=latest`
  const res = await fetch(url, fetchOpts())
  if (!res.ok) throw new Error(`Bluesky API ${res.status}`)
  const data = (await res.json()) as {
    posts?: Array<{
      uri: string
      author?: { handle?: string; displayName?: string }
      record?: { text?: string; createdAt?: string }
    }>
  }
  const out: RawArticle[] = []
  for (const post of data.posts ?? []) {
    const text = post.record?.text ?? ""
    if (!text) continue
    // at://did:plc:xxx/app.bsky.feed.post/rkey → https://bsky.app/profile/handle/post/rkey
    const rkey = post.uri.split("/").pop() ?? ""
    const handle = post.author?.handle ?? ""
    if (!rkey || !handle) continue
    const parsed = RawArticleSchema.safeParse({
      title: `${text.slice(0, 120)}${text.length > 120 ? "…" : ""} — @${handle}`,
      url: `https://bsky.app/profile/${handle}/post/${rkey}`,
      snippet: text.slice(0, 400),
      publishedAt: post.record?.createdAt ? safeDate(post.record.createdAt) : null,
      domain: "bsky.app",
    })
    if (parsed.success) out.push(parsed.data)
  }
  return out
}
