/**
 * RapidAPI real-time-news-data — busca de notícias com METADADO COMPLETO.
 *
 * Host: real-time-news-data.p.rapidapi.com  (env RAPIDAPI_RTND_HOST)
 * Chave: RAPIDAPI_KEY (rotação automática via lib/rapidapi/client em 401/429)
 *
 * POR QUE ESTA API, quando o Google News RSS é gratuito e traz 6x-31x mais
 * volume: ela resolve a ÚNICA limitação real do RSS para clipagem.
 *
 *   RSS do Google devolve:   news.google.com/rss/articles/CBMi...  (redirect)
 *   Esta API devolve:        https://www.timesofisrael.com/hezbollah-...  (canônica)
 *
 * URL canônica importa porque `raw_article_key = sha256(canonical_url)` é a
 * chave de idempotência da deduplicação. Com URL de redirect, o mesmo artigo
 * republicado gera hashes diferentes e entra duplicado no clipping.
 *
 * Shape verificado numa resposta real (2026-07-30):
 *   { status: "OK", request_id, data: {
 *       top_news: [], all_articles: [ {
 *         article_id, title, link, snippet, photo_url, thumbnail_url,
 *         published_datetime_utc, authors[], source_url, source_name, ...
 *       } ], twitter_posts: [] } }
 *
 * Observações da amostra analisada:
 *  - `top_news` e `twitter_posts` vieram VAZIOS — o parser lê os dois mais
 *    `all_articles`, sem assumir que algum exista.
 *  - As datas vinham com 3 MESES de atraso na consulta de teste (query em
 *    inglês/Oriente Médio). O filtro `maxAgeDays` abaixo descarta itens
 *    velhos, para não poluir clipping com arquivo.
 *  - `link` pode vir ausente em algum item; nesse caso o item é descartado
 *    em vez de gerar registro sem URL.
 */
import { z } from "zod"

/** Mesmo contrato dos outros adaptadores em lib/ingest/adapters.ts */
type RawArticle = {
  title: string
  url: string
  snippet: string | null
  publishedAt: Date | null
  domain: string
}

const ItemSchema = z.object({
  title: z.string().min(1),
  link: z.string().url(),
  snippet: z.string().nullish(),
  published_datetime_utc: z.string().nullish(),
  source_name: z.string().nullish(),
  source_url: z.string().nullish(),
  authors: z.array(z.string()).nullish(),
})

const ResponseSchema = z.object({
  status: z.string().optional(),
  data: z
    .object({
      top_news: z.array(z.unknown()).nullish(),
      all_articles: z.array(z.unknown()).nullish(),
    })
    .nullish(),
})

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return ""
  }
}

/**
 * Busca notícias com escopo Brasil/português por padrão.
 *
 * O default é `country: "BR"` e `lang: "pt"` de propósito: a chamada de
 * exemplo da documentação usa US/en, e apontar para lá devolve manchetes
 * americanas irrelevantes para a carteira da TACO (verificado — retornou
 * Hezbollah, Fed, Meta, Taco Bell).
 */
export async function fetchRealTimeNews(
  query: string,
  opts?: {
    country?: string
    lang?: string
    limit?: number
    /** Descarta itens mais velhos que isto. 0 = sem filtro. Default 45 dias. */
    maxAgeDays?: number
  },
): Promise<RawArticle[]> {
  const key = process.env.RAPIDAPI_KEY
  const host = process.env.RAPIDAPI_RTND_HOST
  if (!key || !host) {
    console.warn("[rtnd] RAPIDAPI_RTND_HOST ou RAPIDAPI_KEY ausente — skip")
    return []
  }

  const country = opts?.country ?? "BR"
  const lang = opts?.lang ?? "pt"
  const limit = opts?.limit ?? 100
  const maxAgeDays = opts?.maxAgeDays ?? 45

  const qs = new URLSearchParams({
    query,
    country,
    lang,
    limit: String(limit),
    time_published: "7d",
  })

  let res: Response
  try {
    res = await fetch(`https://${host}/search?${qs}`, {
      method: "GET",
      headers: {
        "x-rapidapi-key": key,
        "x-rapidapi-host": host,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(20000),
    })
  } catch (e) {
    // Falha de rede é registrada, nunca silenciada.
    console.error(`[rtnd] falha de rede: ${e instanceof Error ? e.message : "?"}`)
    return []
  }

  if (!res.ok) {
    // 429 = cota esgotada. Reportar em vez de devolver [] sem explicação:
    // foi exatamente o padrão que deixou 45 monitores GDELT mudos.
    console.error(`[rtnd] HTTP ${res.status} para query="${query.slice(0, 40)}"`)
    return []
  }

  const text = await res.text()
  let parsedBody: unknown
  try {
    parsedBody = JSON.parse(text)
  } catch {
    console.error(`[rtnd] resposta não-JSON: ${text.slice(0, 120)}`)
    return []
  }

  const envelope = ResponseSchema.safeParse(parsedBody)
  if (!envelope.success) {
    console.error("[rtnd] envelope inesperado — shape da API mudou?")
    return []
  }

  // top_news + all_articles: a amostra real trouxe top_news vazio, mas o
  // parser não assume qual dos dois existe.
  const bruto = [
    ...(envelope.data.data?.top_news ?? []),
    ...(envelope.data.data?.all_articles ?? []),
  ]

  const limite = maxAgeDays > 0 ? Date.now() - maxAgeDays * 86_400_000 : 0
  const vistos = new Set<string>()
  const out: RawArticle[] = []
  let descartadosVelhos = 0

  for (const cru of bruto) {
    const item = ItemSchema.safeParse(cru)
    if (!item.success) continue

    const { title, link, snippet, published_datetime_utc, source_url } = item.data

    const publishedAt = published_datetime_utc
      ? new Date(published_datetime_utc)
      : null
    if (publishedAt && Number.isNaN(publishedAt.getTime())) continue

    if (limite && publishedAt && publishedAt.getTime() < limite) {
      descartadosVelhos++
      continue
    }

    // Dedup dentro da própria resposta, por URL canônica.
    if (vistos.has(link)) continue
    vistos.add(link)

    out.push({
      title,
      url: link, // canônica — o ganho real desta API sobre o RSS
      snippet: snippet ?? null,
      publishedAt,
      domain: hostnameOf(link) || hostnameOf(source_url ?? ""),
    })
  }

  if (descartadosVelhos > 0) {
    console.warn(
      `[rtnd] ${descartadosVelhos} item(ns) descartado(s) por serem mais ` +
        `velhos que ${maxAgeDays}d — clipping não é arquivo`,
    )
  }

  return out
}

/** Diagnóstico para /api/health e /integracoes. */
export function isRealTimeNewsConfigured(): boolean {
  return Boolean(process.env.RAPIDAPI_KEY && process.env.RAPIDAPI_RTND_HOST)
}
