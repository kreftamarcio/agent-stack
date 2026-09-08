/**
 * Twitter / X via RapidAPI — dois hosts:
 *
 *  1) twitter-api47.p.rapidapi.com  — search + user by username
 *  2) twitter-x.p.rapidapi.com      — user tweets/replies/details por user_id
 *
 * Env:
 *  RAPIDAPI_KEY | RAPIDAPI_KEY_TWITTER | RAPIDAPI_KEY_BACKUP
 *  RAPIDAPI_TWITTER_HOST=twitter-api47.p.rapidapi.com
 *  RAPIDAPI_TWITTER_X_HOST=twitter-x.p.rapidapi.com
 *  TWITTER_AUTH_TOKEN  (opcional — escrita na API 47)
 */
import { getRapidApiKeys } from "@/lib/rapidapi/client"

function host47(): string {
  return (
    process.env["RAPIDAPI_TWITTER_HOST"]?.trim() ||
    "twitter-api47.p.rapidapi.com"
  )
}

function hostX(): string {
  return (
    process.env["RAPIDAPI_TWITTER_X_HOST"]?.trim() || "twitter-x.p.rapidapi.com"
  )
}

export function isTwitterApiConfigured(): boolean {
  return (
    getRapidApiKeys().length > 0 ||
    Boolean(process.env["RAPIDAPI_KEY_TWITTER"]?.trim())
  )
}

function twitterKeys(): string[] {
  const dedicated = process.env["RAPIDAPI_KEY_TWITTER"]?.trim()
  const base = getRapidApiKeys()
  if (dedicated) return [...new Set([dedicated, ...base])]
  return base
}

async function twitterFetch<T = unknown>(opts: {
  host: string
  path: string
  method?: "GET" | "POST"
  query?: Record<string, string | number | boolean | undefined | null>
  body?: unknown
}): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  const keys = twitterKeys()
  if (keys.length === 0) {
    return { ok: false, status: 0, data: null, error: "RAPIDAPI_KEY ausente" }
  }

  const path = opts.path.startsWith("/") ? opts.path : `/${opts.path}`

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]!
    try {
      const url = new URL(`https://${opts.host}${path}`)
      if (opts.query) {
        for (const [k, v] of Object.entries(opts.query)) {
          if (v === undefined || v === null || v === "") continue
          url.searchParams.set(k, String(v))
        }
      }
      const res = await fetch(url.toString(), {
        method: opts.method || "GET",
        headers: {
          "x-rapidapi-key": key,
          "x-rapidapi-host": opts.host,
          "Content-Type": "application/json",
        },
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        signal: AbortSignal.timeout(25_000),
      })
      const text = await res.text()
      let data: T | null = null
      try {
        data = text ? (JSON.parse(text) as T) : null
      } catch {
        data = null
      }
      if (res.ok) {
        return { ok: true, status: res.status, data }
      }
      if (res.status === 401 || res.status === 403 || res.status === 429) {
        if (i < keys.length - 1) continue
      }
      return {
        ok: false,
        status: res.status,
        data,
        error: `HTTP ${res.status}: ${text.slice(0, 120)}`,
      }
    } catch (e) {
      if (i === keys.length - 1) {
        return {
          ok: false,
          status: 0,
          data: null,
          error: e instanceof Error ? e.message : "erro de rede",
        }
      }
    }
  }
  return { ok: false, status: 0, data: null, error: "falha twitter api" }
}

export type TwitterUser = {
  id?: string
  username?: string
  name?: string
  bio?: string
  location?: string
  followers?: number
  following?: number
}

export type TwitterTweet = {
  id?: string
  text?: string
  createdAt?: string
  author?: { username?: string; name?: string }
  url?: string
  conversationId?: string
}

// ── twitter-api47 ────────────────────────────────────────────────────────────

/** GET /v3/user/by-username (host 47) */
export async function twitterUserByUsername(username: string) {
  const clean = username.replace(/^@/, "").trim()
  return twitterFetch<{ data: TwitterUser }>({
    host: host47(),
    path: "/v3/user/by-username",
    query: { username: clean },
  })
}

/** GET /v3/search (host 47) — busca pública */
export async function twitterSearch(
  query: string,
  opts?: { count?: number; type?: string },
) {
  return twitterFetch<{ data: TwitterTweet[] }>({
    host: host47(),
    path: "/v3/search",
    query: {
      query,
      type: opts?.type || "Latest",
      count: opts?.count ?? 20,
    },
  })
}

/**
 * POST /v3/list/create (host 47) — exige TWITTER_AUTH_TOKEN
 */
export async function twitterCreateList(input: {
  name: string
  description?: string
  isPrivate?: boolean
  listId?: string
}) {
  const authToken = process.env["TWITTER_AUTH_TOKEN"]?.trim()
  if (!authToken) {
    return {
      ok: false as const,
      status: 0,
      data: null,
      error:
        "TWITTER_AUTH_TOKEN ausente. Endpoints de escrita exigem auth da conta X + RAPIDAPI_KEY.",
    }
  }
  return twitterFetch({
    host: host47(),
    path: "/v3/list/create",
    method: "POST",
    query: input.listId ? { listId: input.listId } : undefined,
    body: {
      authToken,
      name: input.name,
      description: input.description || "",
      isPrivate: input.isPrivate ?? true,
    },
  })
}

// ── twitter-x ────────────────────────────────────────────────────────────────

/** GET /user/details?user_id= (host twitter-x) */
export async function twitterXUserDetails(userId: string) {
  return twitterFetch({
    host: hostX(),
    path: "/user/details",
    query: { user_id: userId },
  })
}

/** GET /user/tweets?user_id=&limit= (host twitter-x) */
export async function twitterXUserTweets(
  userId: string,
  opts?: { limit?: number },
) {
  return twitterFetch({
    host: hostX(),
    path: "/user/tweets",
    query: { user_id: userId, limit: opts?.limit ?? 20 },
  })
}

/**
 * GET /user/tweetsandreplies?user_id=&limit=
 * Endpoint do curl autenticado (twitter-x.p.rapidapi.com).
 */
export async function twitterXUserTweetsAndReplies(
  userId: string,
  opts?: { limit?: number },
) {
  return twitterFetch({
    host: hostX(),
    path: "/user/tweetsandreplies",
    query: { user_id: userId, limit: opts?.limit ?? 20 },
  })
}

/**
 * Extrai textos de timeline GraphQL-like do twitter-x.
 */
export function parseTwitterXTimeline(payload: unknown): Array<{
  id: string
  text: string
  createdAt: string | null
  username: string
  url: string
}> {
  const out: Array<{
    id: string
    text: string
    createdAt: string | null
    username: string
    url: string
  }> = []
  const seen = new Set<string>()

  function walk(node: unknown): void {
    if (!node || typeof node !== "object") return
    if (Array.isArray(node)) {
      for (const n of node) walk(n)
      return
    }
    const o = node as Record<string, unknown>

    // Tweet / TweetWithVisibilityResults
    const result = (o.result as Record<string, unknown> | undefined) || o
    const legacy =
      (result.legacy as Record<string, unknown> | undefined) ||
      (o.legacy as Record<string, unknown> | undefined)
    const restId =
      (result.rest_id as string | undefined) ||
      (o.rest_id as string | undefined) ||
      (legacy?.id_str as string | undefined)

    if (legacy && typeof legacy.full_text === "string" && restId) {
      if (!seen.has(restId)) {
        seen.add(restId)
        const user =
          (result.core as { user_results?: { result?: { legacy?: { screen_name?: string } } } })
            ?.user_results?.result?.legacy ||
          (legacy.user as { screen_name?: string } | undefined)
        const username =
          (user as { screen_name?: string } | undefined)?.screen_name || "x"
        out.push({
          id: restId,
          text: legacy.full_text,
          createdAt:
            typeof legacy.created_at === "string" ? legacy.created_at : null,
          username,
          url: `https://x.com/${username}/status/${restId}`,
        })
      }
    }

    for (const v of Object.values(o)) walk(v)
  }

  walk(payload)
  return out
}

/** Probe: api47 search + twitter-x user tweets. */
export async function probeTwitterApi(): Promise<{
  ok: boolean
  detail: string
}> {
  if (!isTwitterApiConfigured()) {
    return { ok: false, detail: "RAPIDAPI_KEY / RAPIDAPI_KEY_TWITTER ausente" }
  }
  const parts: string[] = []
  const a = await twitterUserByUsername("NASA")
  parts.push(a.ok ? `api47:ok` : `api47:fail`)
  // Elon user_id sample from RapidAPI docs
  const b = await twitterXUserTweetsAndReplies("44196397", { limit: 3 })
  parts.push(b.ok ? `twitter-x:ok` : `twitter-x:fail`)
  const ok = a.ok || b.ok
  return {
    ok,
    detail: `${parts.join(" · ")} · hosts=${host47()} + ${hostX()}`,
  }
}
