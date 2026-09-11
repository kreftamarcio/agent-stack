import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { pool } from "@/lib/db"
import { getGroqKeys, isGroqConfigured, probeGroqLive } from "@/lib/ai/groq"
import { isVectorConfigured } from "@/lib/leads/vector"
import { isEnrichmentConfigured } from "@/lib/leads/enrichment"
import { isLocalBusinessConfigured } from "@/lib/leads/local-business"
import { isWhatsAppValidatorConfigured } from "@/lib/leads/whatsapp-validate"
import { isMapsExtractor2Configured } from "@/lib/leads/maps-extractor2"
import { getRapidApiKeys, isRapidApiConfigured } from "@/lib/rapidapi/client"
import { probeAllIntegrations } from "@/lib/integrations/probe"
import { isOpsAuthorized, hasOpsSecret } from "@/lib/auth/ops"

export const dynamic = "force-dynamic"
export const maxDuration = 60

type Check = {
  id: string
  ok: boolean
  detail?: string
  required: boolean
}

async function probeGroq(): Promise<Check> {
  // Groq alimenta chat/IA — não bloqueia Drive/CRM/leads se degraded.
  // Batch de menções tem fallback local (AI_LOCAL_FALLBACK).
  if (!isGroqConfigured()) {
    return {
      id: "groq",
      ok: false,
      required: false,
      detail: "GROQ_API_KEY ausente (chat degraded · batch local ok)",
    }
  }
  const live = await probeGroqLive()
  return {
    id: "groq",
    ok: live.ok,
    required: false,
    detail: live.ok
      ? live.detail
      : `${live.detail} · batch usa fallback local`,
  }
}

async function probeYoutube(): Promise<Check> {
  const key = process.env.YOUTUBE_API_KEY?.trim()
  if (!key) {
    return { id: "youtube", ok: false, required: false, detail: "YOUTUBE_API_KEY ausente (opcional)" }
  }
  // Detecta o erro comum: colar BETTER_AUTH_SECRET no lugar da API key do Google
  if (key === process.env.BETTER_AUTH_SECRET) {
    return {
      id: "youtube",
      ok: false,
      required: false,
      detail: "YOUTUBE_API_KEY igual a BETTER_AUTH_SECRET — chave inválida, gere no Google Cloud",
    }
  }
  try {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=test&maxResults=1&type=video&key=${encodeURIComponent(key)}`
    const res = await fetch(url, { signal: AbortSignal.timeout(12_000) })
    if (res.ok) return { id: "youtube", ok: true, required: false, detail: "ok" }
    const body = await res.text()
    const invalid = body.includes("API_KEY_INVALID") || res.status === 400
    return {
      id: "youtube",
      ok: false,
      required: false,
      detail: invalid ? "API key inválida" : `HTTP ${res.status}`,
    }
  } catch (e) {
    return {
      id: "youtube",
      ok: false,
      required: false,
      detail: e instanceof Error ? e.message : "erro de rede",
    }
  }
}

async function probeUpstash(): Promise<Check> {
  if (!isVectorConfigured()) {
    return { id: "upstash_vector", ok: false, required: false, detail: "não configurado" }
  }
  try {
    const res = await fetch(`${process.env.UPSTASH_VECTOR_REST_URL}/info`, {
      headers: { Authorization: `Bearer ${process.env.UPSTASH_VECTOR_REST_TOKEN}` },
      signal: AbortSignal.timeout(12_000),
    })
    return {
      id: "upstash_vector",
      ok: res.ok,
      required: false,
      detail: res.ok ? "ok" : `HTTP ${res.status}`,
    }
  } catch (e) {
    return {
      id: "upstash_vector",
      ok: false,
      required: false,
      detail: e instanceof Error ? e.message : "erro",
    }
  }
}

async function probeRapid(): Promise<Check> {
  const keys = getRapidApiKeys()
  if (keys.length === 0) {
    return { id: "rapidapi", ok: false, required: false, detail: "RAPIDAPI_KEY ausente" }
  }
  const host = process.env.RAPIDAPI_LBD_HOST || "local-business-data.p.rapidapi.com"
  try {
    const res = await fetch(
      `https://${host}/search?query=advocacia%20Florianopolis&limit=1&language=pt&region=br`,
      {
        headers: {
          "x-rapidapi-key": keys[0]!,
          "x-rapidapi-host": host,
        },
        signal: AbortSignal.timeout(15_000),
      },
    )
    return {
      id: "rapidapi",
      ok: res.ok,
      required: false,
      detail: res.ok
        ? `ok (local-business) · keys=${keys.length}`
        : `HTTP ${res.status} · keys=${keys.length}`,
    }
  } catch (e) {
    return {
      id: "rapidapi",
      ok: false,
      required: false,
      detail: e instanceof Error ? e.message : "erro",
    }
  }
}

async function probeNeon(): Promise<Check> {
  if (!process.env.DATABASE_URL) {
    return { id: "neon", ok: false, required: true, detail: "DATABASE_URL ausente" }
  }
  try {
    const r = await pool.query<{ ok: number }>("select 1::int as ok")
    const ok = r.rows[0]?.ok === 1
    // Contagens úteis para diagnóstico (sem dados sensíveis)
    const counts = await pool.query<{
      users: number
      sources: number
      articles: number
      orgs: number
    }>(`
      select
        (select count(*)::int from "user") as users,
        (select count(*)::int from sources) as sources,
        (select count(*)::int from articles) as articles,
        (select count(*)::int from organizations) as orgs
    `)
    const c = counts.rows[0]
    return {
      id: "neon",
      ok,
      required: true,
      detail: ok
        ? `ok · users=${c.users} sources=${c.sources} articles=${c.articles} orgs=${c.orgs}`
        : "sem resposta",
    }
  } catch (e) {
    return {
      id: "neon",
      ok: false,
      required: true,
      detail: e instanceof Error ? e.message.slice(0, 120) : "erro",
    }
  }
}

/**
 * GET /api/health — status das APIs (sem expor secrets).
 * Autenticado via sessão Better Auth OU Bearer CRON_SECRET.
 */
export async function GET(req: Request) {
  // Bearer CRON_SECRET ou OPS_TASK_SECRET (helper compartilhado) — ou sessão.
  const cronOk = isOpsAuthorized(req)

  if (!cronOk) {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user) {
      return Response.json({ error: "Não autorizado" }, { status: 401 })
    }
  }

  const [neon, groq, youtube, upstash, rapid, integrations] =
    await Promise.all([
      probeNeon(),
      probeGroq(),
      probeYoutube(),
      probeUpstash(),
      probeRapid(),
      probeAllIntegrations().catch(() => null),
    ])

  const config = {
    better_auth: Boolean(process.env.BETTER_AUTH_SECRET),
    better_auth_url: Boolean(process.env.BETTER_AUTH_URL),
    cron_secret: hasOpsSecret(),
    groq_keys: getGroqKeys().length,
    groq_configured: isGroqConfigured(),
    rapidapi: isRapidApiConfigured(),
    rapidapi_keys: getRapidApiKeys().length,
    enrichment: isEnrichmentConfigured(),
    local_business: isLocalBusinessConfigured(),
    whatsapp_validate: isWhatsAppValidatorConfigured(),
    maps_extractor2: isMapsExtractor2Configured(),
    upstash_vector: isVectorConfigured(),
    youtube_key_set: Boolean(process.env.YOUTUBE_API_KEY),
    hosts: {
      lbd: process.env.RAPIDAPI_LBD_HOST || "local-business-data.p.rapidapi.com",
      enrich: process.env.RAPIDAPI_HOST || null,
      gnews13: process.env.RAPIDAPI_GNEWS13_HOST || null,
      maps2: process.env.RAPIDAPI_MAPS2_HOST || null,
      wa: process.env.RAPIDAPI_WA_HOST || null,
      ig: process.env.RAPIDAPI_IG_HOST || null,
      social: process.env.RAPIDAPI_SOCIAL_HOST || null,
      upstash: process.env.UPSTASH_VECTOR_REST_URL || null,
    },
  }

  const checks = [neon, groq, youtube, upstash, rapid]
  const requiredFailed = checks.filter((c) => c.required && !c.ok)
  const ok = requiredFailed.length === 0

  // Rapid: se probe detalhado marca LBD como not subscribed, não minta "ok"
  const rapidDetail = integrations?.rows.find((r) => r.id === "rapid_lbd")
  if (rapidDetail && rapidDetail.status !== "ok" && rapid.ok) {
    rapid.ok = false
    rapid.detail = rapidDetail.detail
  }

  return Response.json({
    ok,
    status: integrations?.status || (ok ? "healthy" : "degraded"),
    checks,
    integrations: integrations
      ? {
          status: integrations.status,
          summary: integrations.summary,
          rows: integrations.rows.map((r) => ({
            id: r.id,
            name: r.name,
            status: r.status,
            required: r.required,
            detail: r.detail,
            fixHint: r.fixHint,
          })),
        }
      : null,
    config,
    ts: new Date().toISOString(),
  })
}
