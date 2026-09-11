/**
 * RapidAPI — social-download-all-in-one
 * POST /v1/social/autolink
 * Body: { "url": "https://..." }
 *
 * Retorna metadados REAIS do post (título, autor, thumbnail, stats, medias).
 * NÃO busca por keyword — precisa da URL pública do post.
 *
 * Uso no TACOCLIP:
 *  - Enriquecer menção de rede social quando já temos o link
 *  - Converter em RawArticle para o feed (clipping)
 */

import { RawArticleSchema, type RawArticle } from "@/lib/ingest/adapters"

const DEFAULT_HOST = "social-download-all-in-one.p.rapidapi.com"
const DEFAULT_PATH = "/v1/social/autolink"

export function isSocialAutolinkConfigured(): boolean {
  return Boolean(process.env.RAPIDAPI_KEY)
}

export type SocialAutolinkMedia = {
  url?: string
  type?: string
  quality?: string
  ext?: string
  label?: string
}

export type SocialAutolinkResult =
  | {
      ok: true
      source: string
      id?: string
      author?: string
      title?: string
      thumbnail?: string
      duration?: number
      url: string
      statistics?: Record<string, number>
      medias: SocialAutolinkMedia[]
      raw: Record<string, unknown>
    }
  | { ok: false; error: string; raw?: unknown }

/**
 * Resolve metadados de TikTok / YouTube / Instagram / etc. a partir da URL.
 */
export async function socialAutolink(socialUrl: string): Promise<SocialAutolinkResult> {
  if (!socialUrl || !/^https?:\/\//i.test(socialUrl)) {
    return { ok: false, error: "URL inválida" }
  }
  if (!process.env.RAPIDAPI_KEY) {
    return { ok: false, error: "RAPIDAPI_KEY ausente" }
  }

  const host = process.env.RAPIDAPI_SOCIAL_HOST || DEFAULT_HOST
  const path = process.env.RAPIDAPI_SOCIAL_PATH || DEFAULT_PATH
  const endpoint = `https://${host}${path.startsWith("/") ? path : `/${path}`}`

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
        "x-rapidapi-host": host,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url: socialUrl }),
      signal: AbortSignal.timeout(45_000),
    })

    const raw = (await res.json()) as Record<string, unknown>
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}`, raw }
    }

    const source = String(raw.source || "social")
    const title = String(raw.title || "").trim()
    const url = String(raw.url || socialUrl)
    if (!title && !raw.id) {
      return { ok: false, error: "Resposta sem metadados úteis", raw }
    }

    return {
      ok: true,
      source,
      id: raw.id != null ? String(raw.id) : undefined,
      author: raw.author != null ? String(raw.author) : raw.unique_id != null ? String(raw.unique_id) : undefined,
      title: title || `${source} post`,
      thumbnail: raw.thumbnail != null ? String(raw.thumbnail) : undefined,
      duration: typeof raw.duration === "number" ? raw.duration : undefined,
      url,
      statistics: (raw.statistics as Record<string, number>) || undefined,
      medias: Array.isArray(raw.medias) ? (raw.medias as SocialAutolinkMedia[]) : [],
      raw,
    }
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "erro social autolink",
    }
  }
}

/** Converte post social autenticado em artigo do feed (se válido). */
export async function socialUrlToArticle(socialUrl: string): Promise<RawArticle | null> {
  const r = await socialAutolink(socialUrl)
  if (!r.ok) return null

  const author = r.author ? `@${r.author}` : r.source
  const title = `${r.title} — ${author}`.slice(0, 280)
  const stats = r.statistics
  const snippetParts = [
    r.source,
    stats?.play_count != null ? `${stats.play_count} views` : null,
    stats?.digg_count != null ? `${stats.digg_count} likes` : null,
    stats?.comment_count != null ? `${stats.comment_count} comments` : null,
  ].filter(Boolean)

  const domain =
    r.source === "youtube"
      ? "youtube.com"
      : r.source === "tiktok"
        ? "tiktok.com"
        : r.source === "instagram"
          ? "instagram.com"
          : "social"

  const parsed = RawArticleSchema.safeParse({
    title,
    url: r.url,
    snippet: snippetParts.join(" · ").slice(0, 400) || null,
    publishedAt: null,
    domain,
  })
  return parsed.success ? parsed.data : null
}
