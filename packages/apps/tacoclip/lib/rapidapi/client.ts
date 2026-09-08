/**
 * Client RapidAPI compartilhado — auth + rotação de chaves.
 *
 * Env:
 *  RAPIDAPI_KEY          (principal)
 *  RAPIDAPI_KEY_BACKUP   (fallback em 401/403/429)
 */

/**
 * Chaves RapidAPI com rotação.
 * Ordem: KEY principal → BACKUP → chaves dedicadas (twitter/ig/tiktok/threads).
 * Muitos produtos estão só numa das keys — o rapidFetch tenta todas em 401/403/429.
 */
export function getRapidApiKeys(): string[] {
  const keys = [
    process.env.RAPIDAPI_KEY,
    process.env.RAPIDAPI_KEY_BACKUP,
    process.env.RAPIDAPI_KEY_TWITTER,
    process.env.RAPIDAPI_KEY_INSTAGRAM,
    process.env.RAPIDAPI_KEY_TIKTOK,
    process.env.RAPIDAPI_KEY_THREADS,
  ]
    .map((k) => k?.trim())
    .filter((k): k is string => Boolean(k && k.length > 10))
  return [...new Set(keys)]
}

export function isRapidApiConfigured(): boolean {
  return getRapidApiKeys().length > 0
}

/** Compat: 1ª chave (maioria dos módulos ainda lê process.env.RAPIDAPI_KEY). */
export function primaryRapidApiKey(): string | undefined {
  return getRapidApiKeys()[0]
}

function shouldRotate(status: number): boolean {
  return status === 401 || status === 403 || status === 429
}

export type RapidRequestOptions = {
  host: string
  path: string
  method?: "GET" | "POST"
  query?: Record<string, string | number | boolean | undefined | null>
  body?: unknown
  timeoutMs?: number
}

function buildUrl(
  host: string,
  path: string,
  query?: RapidRequestOptions["query"],
): string {
  const p = path.startsWith("/") ? path : `/${path}`
  const url = new URL(`https://${host}${p}`)
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null || v === "") continue
      url.searchParams.set(k, String(v))
    }
  }
  return url.toString()
}

export type RapidResponse<T = unknown> = {
  ok: boolean
  status: number
  data: T | null
  text: string
  keyIndex: number
  error?: string
}

/**
 * Fetch autenticado com rotação automática de RAPIDAPI_KEY → BACKUP.
 */
export async function rapidFetch<T = unknown>(
  opts: RapidRequestOptions,
): Promise<RapidResponse<T>> {
  const keys = getRapidApiKeys()
  if (keys.length === 0) {
    return {
      ok: false,
      status: 0,
      data: null,
      text: "",
      keyIndex: -1,
      error: "RAPIDAPI_KEY ausente",
    }
  }

  const method = opts.method ?? (opts.body !== undefined ? "POST" : "GET")
  const url = buildUrl(opts.host, opts.path, opts.query)
  const timeoutMs = opts.timeoutMs ?? 25_000

  let last: RapidResponse<T> = {
    ok: false,
    status: 0,
    data: null,
    text: "",
    keyIndex: 0,
    error: "sem tentativa",
  }

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]!
    try {
      const res = await fetch(url, {
        method,
        headers: {
          "x-rapidapi-key": key,
          "x-rapidapi-host": opts.host,
          Accept: "application/json",
          ...(opts.body !== undefined
            ? { "Content-Type": "application/json" }
            : {}),
        },
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        signal: AbortSignal.timeout(timeoutMs),
      })

      const text = await res.text()
      let data: T | null = null
      try {
        data = text ? (JSON.parse(text) as T) : null
      } catch {
        data = null
      }

      last = {
        ok: res.ok,
        status: res.status,
        data,
        text,
        keyIndex: i,
        error: res.ok ? undefined : `HTTP ${res.status}`,
      }

      if (res.ok) return last
      if (!shouldRotate(res.status) || i === keys.length - 1) return last
      console.warn(
        `[rapidapi] host=${opts.host} key#${i + 1} → ${res.status}, tentando backup…`,
      )
    } catch (e) {
      last = {
        ok: false,
        status: 0,
        data: null,
        text: "",
        keyIndex: i,
        error: e instanceof Error ? e.message : String(e),
      }
      if (i === keys.length - 1) return last
    }
  }

  return last
}
