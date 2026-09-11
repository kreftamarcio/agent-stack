/**
 * RapidAPI instagram-scraper-ai1 — 100% dados autenticados
 * Host: instagram-scraper-ai1.p.rapidapi.com
 *
 * Endpoint validado:
 *   GET /media/comments/?media_id={id}
 *   → { comments: [{ pk, text, created_at, comment_like_count, user: {...} }] }
 *
 * Uso TACOCLIP (clipping / reputação):
 *  - Analisar comentários de um post IG de veículo/cliente
 *  - Extrair sentimento via pipeline existente (Groq) em etapa seguinte
 *
 * Requer media_id numérico (não URL). Extrator de ID de URL inclusa.
 */

const DEFAULT_HOST = "instagram-scraper-ai1.p.rapidapi.com"

export function isInstagramScraperConfigured(): boolean {
  return Boolean(process.env.RAPIDAPI_KEY)
}

function host() {
  return process.env.RAPIDAPI_IG_HOST || DEFAULT_HOST
}

export type IgCommentUser = {
  id?: string
  pk?: string
  username?: string
  full_name?: string
  is_verified?: boolean
  profile_pic_url?: string
}

export type IgComment = {
  pk: string
  text: string
  created_at?: number
  comment_like_count?: number
  is_edited?: boolean
  user?: IgCommentUser
}

export type IgCommentsResult =
  | {
      ok: true
      mediaId: string
      count: number
      comments: IgComment[]
      /** amostra limpa p/ UI / IA */
      sampleTexts: string[]
    }
  | { ok: false; error: string; mediaId?: string }

/**
 * Extrai media_id de URL Instagram ou devolve se já for numérico.
 * Exemplos:
 *  - https://www.instagram.com/p/XXXX/ → tenta capturar id se presente em query
 *  - 3410747375005229467 → ok
 *  - reel/ABC123 — shortcode não resolve sem outro endpoint (retorna null)
 */
export function extractInstagramMediaId(input: string): string | null {
  const s = input.trim()
  if (/^\d{5,}$/.test(s)) return s

  // ?media_id= or /media/ID
  const q = s.match(/media_id=(\d+)/i)
  if (q) return q[1]

  const path = s.match(/\/(?:p|reel|tv)\/([^/?#]+)/i)
  // shortcode não convertemos sem API — retorna null
  if (path && /^\d+$/.test(path[1])) return path[1]

  // alguns links embed usam id no path
  const any = s.match(/(?:^|[^\d])(\d{15,})(?:[^\d]|$)/)
  if (any) return any[1]

  return null
}

async function igGet(path: string): Promise<Record<string, unknown> | null> {
  if (!process.env.RAPIDAPI_KEY) return null
  const h = host()
  const url = `https://${h}${path.startsWith("/") ? path : `/${path}`}`

  const res = await fetch(url, {
    method: "GET",
    headers: {
      "x-rapidapi-key": process.env.RAPIDAPI_KEY,
      "x-rapidapi-host": h,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(30_000),
  })

  if (!res.ok) {
    console.warn("[instagram] HTTP", res.status, path)
    return null
  }
  return (await res.json()) as Record<string, unknown>
}

/**
 * Comentários de um media_id — dados reais da API.
 * amount: pede mais no query se a API aceitar (default 50).
 */
export async function fetchMediaComments(
  mediaIdOrUrl: string,
  opts?: { amount?: number },
): Promise<IgCommentsResult> {
  const mediaId = extractInstagramMediaId(mediaIdOrUrl)
  if (!mediaId) {
    return {
      ok: false,
      error:
        "Informe media_id numérico (ex: 3410747375005229467). Shortcode /p/ABC exige conversão.",
    }
  }

  if (!process.env.RAPIDAPI_KEY) {
    return { ok: false, error: "RAPIDAPI_KEY ausente", mediaId }
  }

  const amount = Math.min(opts?.amount ?? 50, 100)
  const path = `/media/comments/?media_id=${encodeURIComponent(mediaId)}&amount=${amount}`
  const json = await igGet(path)

  if (!json) {
    return { ok: false, error: "Falha na API Instagram", mediaId }
  }

  if (json.status === "fail") {
    return {
      ok: false,
      error: String(json.message || "fail"),
      mediaId,
    }
  }

  const raw = (json.comments as Array<Record<string, unknown>>) ?? []
  const comments: IgComment[] = []

  for (const c of raw) {
    const text = String(c.text || "").trim()
    if (!text) continue
    const user = c.user as Record<string, unknown> | undefined
    comments.push({
      pk: String(c.pk || ""),
      text,
      created_at: typeof c.created_at === "number" ? c.created_at : undefined,
      comment_like_count:
        typeof c.comment_like_count === "number" ? c.comment_like_count : undefined,
      is_edited: Boolean(c.is_edited),
      user: user
        ? {
            id: user.id != null ? String(user.id) : undefined,
            pk: user.pk != null ? String(user.pk) : undefined,
            username: user.username != null ? String(user.username) : undefined,
            full_name: user.full_name != null ? String(user.full_name) : undefined,
            is_verified: Boolean(user.is_verified),
            profile_pic_url:
              user.profile_pic_url != null ? String(user.profile_pic_url) : undefined,
          }
        : undefined,
    })
  }

  // ordena por likes desc (mais relevantes primeiro)
  comments.sort((a, b) => (b.comment_like_count || 0) - (a.comment_like_count || 0))

  return {
    ok: true,
    mediaId,
    count: comments.length,
    comments,
    sampleTexts: comments.slice(0, 30).map((c) => c.text),
  }
}

/**
 * Resumo leve p/ activity / UI (sem gastar LLM se não quiser).
 */
export function summarizeComments(result: Extract<IgCommentsResult, { ok: true }>) {
  const verified = result.comments.filter((c) => c.user?.is_verified).length
  const withLikes = result.comments.filter((c) => (c.comment_like_count || 0) > 0).length
  return {
    mediaId: result.mediaId,
    total: result.count,
    verifiedUsers: verified,
    withLikes,
    top: result.comments.slice(0, 10).map((c) => ({
      text: c.text.slice(0, 200),
      likes: c.comment_like_count || 0,
      user: c.user?.username || c.user?.full_name || "anon",
      verified: c.user?.is_verified || false,
    })),
  }
}
