/**
 * Instagram Statistics API (RapidAPI)
 * Host: instagram-statistics-api.p.rapidapi.com
 *
 * Endpoint validado:
 *   GET /community?url=https://www.instagram.com/{username}/
 *   → meta.code 200 + data { name, usersCount, screenName, url, avgER, ... }
 *
 * Env:
 *  RAPIDAPI_KEY | RAPIDAPI_KEY_INSTAGRAM
 *  RAPIDAPI_IG_STATS_HOST=instagram-statistics-api.p.rapidapi.com
 */
import { getRapidApiKeys } from "@/lib/rapidapi/client"

function host(): string {
  return (
    process.env["RAPIDAPI_IG_STATS_HOST"]?.trim() ||
    "instagram-statistics-api.p.rapidapi.com"
  )
}

function keys(): string[] {
  const dedicated = process.env["RAPIDAPI_KEY_INSTAGRAM"]?.trim()
  const base = getRapidApiKeys()
  if (dedicated) return [...new Set([dedicated, ...base])]
  return base
}

export function isInstagramStatsConfigured(): boolean {
  return keys().length > 0
}

export type IgCommunityStats = {
  cid?: string
  socialType?: string
  groupID?: string
  url?: string
  name?: string
  image?: string
  description?: string
  screenName?: string
  usersCount?: number
  communityStatus?: string
  isBlocked?: boolean
  isClosed?: boolean
  verified?: boolean
  tags?: string[]
  suggestedTags?: string[]
  avgER?: number
  avgInteractions?: number
  avgViews?: number
  ratingIndex?: number
  ratingTags?: string[]
}

function normalizeProfileUrl(input: string): string {
  const s = input.trim()
  if (s.startsWith("http")) return s.replace(/\/?$/, "/")
  const user = s.replace(/^@/, "").replace(/\/$/, "")
  return `https://www.instagram.com/${user}/`
}

async function igStatsFetch<T = unknown>(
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
        signal: AbortSignal.timeout(25_000),
      })
      const text = await res.text()
      let json: T | null = null
      try {
        json = text ? (JSON.parse(text) as T) : null
      } catch {
        json = null
      }
      if (res.ok) return { ok: true, status: res.status, data: json }
      if (
        (res.status === 401 || res.status === 403 || res.status === 429) &&
        i < ks.length - 1
      ) {
        continue
      }
      return {
        ok: false,
        status: res.status,
        data: json,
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
  return { ok: false, status: 0, data: null, error: "falha IG stats" }
}

/**
 * Estatísticas da comunidade / perfil Instagram.
 * @param profileUrlOrUsername URL completa ou @username
 */
export async function instagramCommunityStats(
  profileUrlOrUsername: string,
): Promise<
  | { ok: true; stats: IgCommunityStats; raw: unknown }
  | { ok: false; error: string; status?: number }
> {
  const url = normalizeProfileUrl(profileUrlOrUsername)
  const r = await igStatsFetch<{
    meta?: { code?: number; message?: string }
    data?: IgCommunityStats
  }>("/community", { url })

  if (!r.ok) {
    return { ok: false, error: r.error || "falha", status: r.status }
  }
  const stats = r.data?.data
  if (!stats) {
    return {
      ok: false,
      error: r.data?.meta?.message || "resposta sem data",
      status: r.status,
    }
  }
  return { ok: true, stats, raw: r.data }
}

/**
 * Posts do perfil no intervalo (formato de data: DD.MM.YYYY).
 * Ex.: from=01.01.2025 to=01.07.2025
 */
export async function instagramCommunityPosts(
  profileUrlOrUsername: string,
  opts: { from: string; to: string },
): Promise<
  | { ok: true; posts: unknown[]; raw: unknown }
  | { ok: false; error: string; status?: number }
> {
  const url = normalizeProfileUrl(profileUrlOrUsername)
  const r = await igStatsFetch<{
    meta?: { code?: number; message?: string }
    data?: { posts?: unknown[] }
  }>("/posts", {
    url,
    from: opts.from,
    to: opts.to,
  })
  if (!r.ok) {
    return { ok: false, error: r.error || "falha", status: r.status }
  }
  const posts = r.data?.data?.posts
  if (!Array.isArray(posts)) {
    return {
      ok: false,
      error: r.data?.meta?.message || "resposta sem posts",
      status: r.status,
    }
  }
  return { ok: true, posts, raw: r.data }
}

/** Formata Date → DD.MM.YYYY exigido pela API. */
export function formatIgStatsDate(d: Date): string {
  const dd = String(d.getDate()).padStart(2, "0")
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const yyyy = d.getFullYear()
  return `${dd}.${mm}.${yyyy}`
}

/** Probe: community do @instagram → 200. */
export async function probeInstagramStatsApi(): Promise<{
  ok: boolean
  detail: string
}> {
  if (!isInstagramStatsConfigured()) {
    return { ok: false, detail: "RAPIDAPI_KEY ausente" }
  }
  const r = await instagramCommunityStats(
    "https://www.instagram.com/instagram/",
  )
  if (r.ok) {
    return {
      ok: true,
      detail: `ok host=${host()} · ${r.stats.name || r.stats.screenName || "profile"} · followers=${r.stats.usersCount ?? "?"}`,
    }
  }
  return { ok: false, detail: r.error }
}
