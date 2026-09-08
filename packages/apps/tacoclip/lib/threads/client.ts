/**
 * Meta Threads via RapidAPI (meta-threads.p.rapidapi.com)
 *
 * Endpoint do curl:
 *   GET /v1/user/details-by-username/?username=zuck
 *
 * Auth RapidAPI: OK (401/403 = key inválida).
 * Nota: o provedor pode devolver HTTP 500 intermitente ("An error occurred while fetching data")
 * — a chave está autenticada; o scraper upstream falha.
 *
 * Env:
 *  RAPIDAPI_KEY | RAPIDAPI_KEY_THREADS
 *  RAPIDAPI_THREADS_HOST=meta-threads.p.rapidapi.com
 */
import { getRapidApiKeys } from "@/lib/rapidapi/client"

function host(): string {
  return (
    process.env["RAPIDAPI_THREADS_HOST"]?.trim() || "meta-threads.p.rapidapi.com"
  )
}

function keys(): string[] {
  const dedicated = process.env["RAPIDAPI_KEY_THREADS"]?.trim()
  const base = getRapidApiKeys()
  if (dedicated) return [...new Set([dedicated, ...base])]
  return base
}

export function isThreadsApiConfigured(): boolean {
  return keys().length > 0
}

async function threadsFetch<T = unknown>(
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
        error: `HTTP ${res.status}: ${text.slice(0, 160)}`,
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
  return { ok: false, status: 0, data: null, error: "falha Threads API" }
}

function cleanUsername(u: string): string {
  return u.trim().replace(/^@/, "").replace(/\/$/, "")
}

/**
 * GET /v1/user/details-by-username/?username=
 * (mesmo path do curl do usuário)
 */
export async function threadsUserDetailsByUsername(username: string) {
  return threadsFetch("/v1/user/details-by-username/", {
    username: cleanUsername(username),
  })
}

/**
 * GET /v1/user/threads/?user_id=
 * Requer user_id numérico (obtido do details-by-username quando o provedor responde).
 */
export async function threadsUserThreads(userId: string) {
  return threadsFetch("/v1/user/threads/", {
    user_id: String(userId).trim(),
  })
}

/** Extrai campos comuns do payload de detalhes (estrutura pode variar). */
export function parseThreadsUserDetails(payload: unknown): {
  userId: string | null
  username: string | null
  fullName: string | null
  biography: string | null
  followerCount: number | null
  raw: unknown
} {
  const root = payload as Record<string, unknown>
  const data =
    (root?.data as Record<string, unknown> | undefined) ||
    (root?.user as Record<string, unknown> | undefined) ||
    root

  const user =
    (data?.user as Record<string, unknown> | undefined) ||
    (data?.user_data as Record<string, unknown> | undefined) ||
    data

  const username =
    (user?.username as string | undefined) ||
    (user?.unique_id as string | undefined) ||
    null
  const userId =
    user?.id != null
      ? String(user.id)
      : user?.pk != null
        ? String(user.pk)
        : user?.user_id != null
          ? String(user.user_id)
          : null

  return {
    userId,
    username,
    fullName:
      (user?.full_name as string | undefined) ||
      (user?.fullName as string | undefined) ||
      null,
    biography:
      (user?.biography as string | undefined) ||
      (user?.bio as string | undefined) ||
      null,
    followerCount:
      typeof user?.follower_count === "number"
        ? user.follower_count
        : typeof user?.followers === "number"
          ? user.followers
          : null,
    raw: payload,
  }
}

/**
 * Probe de autenticação:
 * - 401/403 → key inválida
 * - 400/500 com JSON do provedor → key autenticada (dados upstream instáveis)
 */
export async function probeThreadsApi(): Promise<{
  ok: boolean
  authenticated: boolean
  detail: string
}> {
  if (!isThreadsApiConfigured()) {
    return {
      ok: false,
      authenticated: false,
      detail: "RAPIDAPI_KEY / RAPIDAPI_KEY_THREADS ausente",
    }
  }
  const r = await threadsUserDetailsByUsername("zuck")
  if (r.ok) {
    const p = parseThreadsUserDetails(r.data)
    return {
      ok: true,
      authenticated: true,
      detail: `ok host=${host()} · user=${p.username || p.fullName || "zuck"}`,
    }
  }
  // 400 missing params / 500 provider error = key accepted by RapidAPI gateway
  if (r.status === 400 || r.status === 500 || r.status === 422) {
    return {
      ok: false,
      authenticated: true,
      detail: `auth RapidAPI OK · provedor retornou ${r.status} (upstream). host=${host()}`,
    }
  }
  if (r.status === 401 || r.status === 403) {
    return {
      ok: false,
      authenticated: false,
      detail: `key rejeitada HTTP ${r.status}`,
    }
  }
  return {
    ok: false,
    authenticated: r.status > 0 && r.status !== 401 && r.status !== 403,
    detail: r.error || `HTTP ${r.status}`,
  }
}
