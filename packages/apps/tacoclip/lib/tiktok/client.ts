/**
 * TikTok via RapidAPI (tiktok-api-fast-reliable-data-scraper)
 *
 * Endpoints validados:
 *   GET /user/{username}/feed
 *   GET /user/{username}
 *   GET /user/info?username=
 *   GET /user/feed?username=
 *
 * Env:
 *  RAPIDAPI_KEY | RAPIDAPI_KEY_TIKTOK
 *  RAPIDAPI_TIKTOK_HOST=tiktok-api-fast-reliable-data-scraper.p.rapidapi.com
 */
import { getRapidApiKeys } from "@/lib/rapidapi/client"

function host(): string {
  return (
    process.env["RAPIDAPI_TIKTOK_HOST"]?.trim() ||
    "tiktok-api-fast-reliable-data-scraper.p.rapidapi.com"
  )
}

function keys(): string[] {
  const dedicated = process.env["RAPIDAPI_KEY_TIKTOK"]?.trim()
  const base = getRapidApiKeys()
  if (dedicated) return [...new Set([dedicated, ...base])]
  return base
}

export function isTikTokApiConfigured(): boolean {
  return keys().length > 0
}

async function tiktokFetch<T = unknown>(
  path: string,
  query?: Record<string, string | number | undefined>,
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  const ks = keys()
  if (ks.length === 0) {
    return { ok: false, status: 0, data: null, error: "RAPIDAPI_KEY ausente" }
  }
  const h = host()
  const p = path.startsWith("/") ? path : `/${path}`

  for (let i = 0; i < ks.length; i++) {
    try {
      const url = new URL(`https://${h}${p}`)
      if (query) {
        for (const [k, v] of Object.entries(query)) {
          if (v === undefined || v === null || v === "") continue
          url.searchParams.set(k, String(v))
        }
      }
      const res = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "x-rapidapi-key": ks[i]!,
          "x-rapidapi-host": h,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(30_000),
      })
      const text = await res.text()
      let data: T | null = null
      try {
        data = text ? (JSON.parse(text) as T) : null
      } catch {
        data = null
      }
      if (res.ok) return { ok: true, status: res.status, data }
      if (
        (res.status === 401 || res.status === 403 || res.status === 429) &&
        i < ks.length - 1
      ) {
        continue
      }
      return {
        ok: false,
        status: res.status,
        data,
        error: `HTTP ${res.status}: ${text.slice(0, 120)}`,
      }
    } catch (e) {
      if (i === ks.length - 1) {
        return {
          ok: false,
          status: 0,
          data: null,
          error: e instanceof Error ? e.message : "erro de rede",
        }
      }
    }
  }
  return { ok: false, status: 0, data: null, error: "falha TikTok API" }
}

export type TikTokVideoItem = {
  id: string
  desc: string
  createTime: number | null
  author: string
  url: string
  playCount?: number
  diggCount?: number
  commentCount?: number
  shareCount?: number
}

function cleanUsername(u: string): string {
  return u.trim().replace(/^@/, "").replace(/\/$/, "")
}

/** GET /user/{username} — perfil */
export async function tiktokUserProfile(username: string) {
  const u = cleanUsername(username)
  return tiktokFetch(`/user/${encodeURIComponent(u)}`)
}

/** GET /user/{username}/feed — feed (curl validado) */
export async function tiktokUserFeed(username: string) {
  const u = cleanUsername(username)
  return tiktokFetch(`/user/${encodeURIComponent(u)}/feed`)
}

/** GET /user/info?username= */
export async function tiktokUserInfo(username: string) {
  return tiktokFetch("/user/info", { username: cleanUsername(username) })
}

/**
 * Extrai vídeos de payload aweme_list (feed).
 */
export function parseTikTokFeed(payload: unknown): TikTokVideoItem[] {
  const out: TikTokVideoItem[] = []
  const root = payload as {
    data?: { aweme_list?: unknown[] }
    aweme_list?: unknown[]
  }
  const list =
    root?.data?.aweme_list ||
    root?.aweme_list ||
    (Array.isArray((payload as { data?: unknown }).data)
      ? ((payload as { data: unknown[] }).data as unknown[])
      : null)

  if (!Array.isArray(list)) return out

  for (const item of list) {
    const a = item as Record<string, unknown>
    const id = String(a.aweme_id || a.id || "")
    const desc = String(a.desc || a.description || "").trim()
    const authorObj = a.author as
      | { unique_id?: string; nickname?: string }
      | undefined
    const author =
      authorObj?.unique_id || authorObj?.nickname || "tiktok"
    if (!id && !desc) continue
    const stats = a.statistics as
      | {
          play_count?: number
          digg_count?: number
          comment_count?: number
          share_count?: number
        }
      | undefined
    const createTime =
      typeof a.create_time === "number"
        ? a.create_time
        : typeof a.createTime === "number"
          ? a.createTime
          : null
    out.push({
      id: id || `tt-${out.length}`,
      desc: desc || "(sem legenda)",
      createTime,
      author,
      url: id
        ? `https://www.tiktok.com/@${author}/video/${id}`
        : `https://www.tiktok.com/@${author}`,
      playCount: stats?.play_count,
      diggCount: stats?.digg_count,
      commentCount: stats?.comment_count,
      shareCount: stats?.share_count,
    })
  }
  return out
}

export async function probeTikTokApi(): Promise<{
  ok: boolean
  detail: string
}> {
  if (!isTikTokApiConfigured()) {
    return { ok: false, detail: "RAPIDAPI_KEY / RAPIDAPI_KEY_TIKTOK ausente" }
  }
  const r = await tiktokUserFeed("khaby.lame")
  if (!r.ok) return { ok: false, detail: r.error || `HTTP ${r.status}` }
  const videos = parseTikTokFeed(r.data)
  return {
    ok: true,
    detail: `ok host=${host()} · feed videos=${videos.length}`,
  }
}
