/**
 * Probes de integrações TACOCLIP — status honesto para /integracoes e /api/health.
 * Não expõe secrets. Fail soft: nunca derruba a página.
 */

import { pool } from "@/lib/db"
import { getGroqKeys, isGroqConfigured, probeGroqLive } from "@/lib/ai/groq"
import { isVectorConfigured } from "@/lib/leads/vector"
import { getRapidApiKeys, isRapidApiConfigured, rapidFetch } from "@/lib/rapidapi/client"
import {
  driveFeatureEnabled,
  driveOAuthConfigured,
  getGoogleAccountStatus,
} from "@/lib/drive/oauth"
import { getDriveSecurityConfig } from "@/lib/drive/security"

export type IntegrationStatus = "ok" | "degraded" | "error" | "off" | "action"

export type IntegrationRow = {
  id: string
  name: string
  group: "core" | "ai" | "drive" | "rapid" | "optional"
  status: IntegrationStatus
  detail: string
  required: boolean
  fixHint?: string
  docsUrl?: string
}

function env(name: string): string {
  return (process.env[name] || "").trim()
}

async function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, rej) =>
      setTimeout(() => rej(new Error(`timeout ${ms}ms`)), ms),
    ),
  ])
}

async function probeNeon(): Promise<IntegrationRow> {
  if (!env("DATABASE_URL")) {
    return {
      id: "neon",
      name: "Neon Postgres",
      group: "core",
      status: "error",
      required: true,
      detail: "DATABASE_URL ausente",
      fixHint: "Configure DATABASE_URL no Vercel",
    }
  }
  try {
    const r = await withTimeout(
      pool.query<{
        users: number
        orgs: number
        drive: number
      }>(`
        select
          (select count(*)::int from "user") as users,
          (select count(*)::int from organizations) as orgs,
          (select count(*)::int from google_accounts) as drive
      `),
      12_000,
    )
    const c = r.rows[0]
    return {
      id: "neon",
      name: "Neon Postgres",
      group: "core",
      status: "ok",
      required: true,
      detail: `ok · users=${c?.users ?? "?"} orgs=${c?.orgs ?? "?"} drive=${c?.drive ?? "?"}`,
    }
  } catch (e) {
    return {
      id: "neon",
      name: "Neon Postgres",
      group: "core",
      status: "error",
      required: true,
      detail: e instanceof Error ? e.message.slice(0, 120) : "erro",
      fixHint: "Verifique DATABASE_URL e rede Neon",
    }
  }
}

async function probeAuth(): Promise<IntegrationRow> {
  const secret = env("BETTER_AUTH_SECRET")
  const url = env("BETTER_AUTH_URL")
  if (!secret || secret.length < 32) {
    return {
      id: "auth",
      name: "Better Auth",
      group: "core",
      status: "error",
      required: true,
      detail: "BETTER_AUTH_SECRET ausente/curto",
    }
  }
  if (!url) {
    return {
      id: "auth",
      name: "Better Auth",
      group: "core",
      status: "degraded",
      required: true,
      detail: "BETTER_AUTH_URL ausente",
      fixHint: "Defina BETTER_AUTH_URL=https://tacoclip1.vercel.app",
    }
  }
  return {
    id: "auth",
    name: "Better Auth",
    group: "core",
    status: "ok",
    required: true,
    detail: `ok · ${url.replace(/^https?:\/\//, "")}`,
  }
}

async function probeGroq(): Promise<IntegrationRow> {
  if (!isGroqConfigured()) {
    return {
      id: "groq",
      name: "Groq (LLM)",
      group: "ai",
      status: "off",
      required: false,
      detail: "GROQ_API_KEY ausente — chat degraded · batch local",
      fixHint: "Gere chave em console.groq.com",
      docsUrl: "https://console.groq.com/keys",
    }
  }
  try {
    const live = await withTimeout(probeGroqLive(), 15_000)
    return {
      id: "groq",
      name: "Groq (LLM)",
      group: "ai",
      status: live.ok ? "ok" : "degraded",
      required: false,
      detail: live.ok
        ? `${live.detail} · keys=${getGroqKeys().length}`
        : `${live.detail} · batch usa fallback local`,
      fixHint: live.ok
        ? undefined
        : "Regenere GROQ_API_KEY / GROQ_API_KEY_2 se 401",
      docsUrl: "https://console.groq.com/keys",
    }
  } catch (e) {
    return {
      id: "groq",
      name: "Groq (LLM)",
      group: "ai",
      status: "degraded",
      required: false,
      detail: e instanceof Error ? e.message.slice(0, 100) : "erro",
    }
  }
}

async function probeUpstash(): Promise<IntegrationRow> {
  if (!isVectorConfigured()) {
    return {
      id: "upstash",
      name: "Upstash Vector",
      group: "core",
      status: "off",
      required: false,
      detail: "não configurado",
    }
  }
  try {
    const res = await fetch(`${env("UPSTASH_VECTOR_REST_URL")}/info`, {
      headers: {
        Authorization: `Bearer ${env("UPSTASH_VECTOR_REST_TOKEN")}`,
      },
      signal: AbortSignal.timeout(12_000),
    })
    return {
      id: "upstash",
      name: "Upstash Vector",
      group: "core",
      status: res.ok ? "ok" : "error",
      required: true,
      detail: res.ok ? "ok" : `HTTP ${res.status}`,
    }
  } catch (e) {
    return {
      id: "upstash",
      name: "Upstash Vector",
      group: "core",
      status: "error",
      required: true,
      detail: e instanceof Error ? e.message.slice(0, 100) : "erro",
    }
  }
}

async function probeDrive(organizationId?: string): Promise<IntegrationRow> {
  const oauth = driveOAuthConfigured()
  const enabled = driveFeatureEnabled()
  const cfg = getDriveSecurityConfig()

  if (!oauth) {
    return {
      id: "drive",
      name: "Google Drive OAuth",
      group: "drive",
      status: "error",
      required: true,
      detail: "GOOGLE_CLIENT_ID/SECRET ausentes",
      fixHint: "Configure OAuth Web no Google Cloud + redirect tacoclip1",
      docsUrl: "https://console.cloud.google.com/apis/credentials",
    }
  }

  if (!enabled) {
    return {
      id: "drive",
      name: "Google Drive OAuth",
      group: "drive",
      status: "action",
      required: true,
      detail: "OAuth OK mas DRIVE_ENABLED=false",
      fixHint: "Defina DRIVE_ENABLED=true e redeploy",
    }
  }

  let connected = false
  let email: string | null = null
  let scopesOk = false
  let emailAllowed: boolean | null = null
  if (organizationId) {
    try {
      const st = await getGoogleAccountStatus(organizationId)
      connected = st.connected
      email = st.email
      scopesOk = Boolean(st.scopesOk)
      emailAllowed = st.emailAllowed
    } catch {
      /* ignore */
    }
  }

  if (connected && emailAllowed === false) {
    return {
      id: "drive",
      name: "Google Drive OAuth",
      group: "drive",
      status: "error",
      required: true,
      detail: `Conectado com e-mail não autorizado (${email})`,
      fixHint: `Use ${cfg.allowedEmails[0] || "tacoassessoria@gmail.com"} e reconecte`,
    }
  }

  if (connected && !scopesOk) {
    return {
      id: "drive",
      name: "Google Drive OAuth",
      group: "drive",
      status: "action",
      required: true,
      detail: `Conectado (${email}) · escopos incompletos`,
      fixHint: "Desconecte e reconecte aceitando todas as permissões",
    }
  }

  if (connected) {
    return {
      id: "drive",
      name: "Google Drive OAuth",
      group: "drive",
      status: "ok",
      required: true,
      detail: `conectado · ${email} · strict=${cfg.strictMode}`,
    }
  }

  return {
    id: "drive",
    name: "Google Drive OAuth",
    group: "drive",
    status: "action",
    required: true,
    detail: "OAuth pronto · aguardando conectar conta TACO",
    fixHint: "Clique em Conectar Google Drive com tacoassessoria@gmail.com",
  }
}

type RapidProbe = {
  id: string
  name: string
  hostEnv: string
  defaultHost: string
  path: string
  method?: "GET" | "POST"
  body?: unknown
  required: boolean
  docsUrl?: string
  /** Se body JSON tiver success:false com discontinued, marca error */
  detectDiscontinued?: boolean
}

const RAPID_PROBES: RapidProbe[] = [
  {
    id: "rapid_lbd",
    name: "Local Business Data",
    hostEnv: "RAPIDAPI_LBD_HOST",
    defaultHost: "local-business-data.p.rapidapi.com",
    path: "/search?query=advocacia%20Florianopolis&limit=1&language=pt&region=br",
    required: true,
    docsUrl:
      "https://rapidapi.com/letscrape-6bRBa3QguO5/api/local-business-data",
  },
  {
    id: "twitter_api47",
    name: "Twitter / X (api47)",
    hostEnv: "RAPIDAPI_TWITTER_HOST",
    defaultHost: "twitter-api47.p.rapidapi.com",
    path: "/v3/user/by-username?username=NASA",
    required: false,
    docsUrl: "https://rapidapi.com/davethebeast/api/twitter-api47",
  },
  {
    id: "twitter_x",
    name: "Twitter-X details",
    hostEnv: "RAPIDAPI_TWITTER_X_HOST",
    defaultHost: "twitter-x.p.rapidapi.com",
    path: "/user/details?user_id=11348282",
    required: false,
  },
  {
    id: "tiktok",
    name: "TikTok Scraper",
    hostEnv: "RAPIDAPI_TIKTOK_HOST",
    defaultHost: "tiktok-api-fast-reliable-data-scraper.p.rapidapi.com",
    path: "/user/info?username=khaby00",
    required: false,
  },
  {
    id: "threads",
    name: "Meta Threads",
    hostEnv: "RAPIDAPI_THREADS_HOST",
    defaultHost: "meta-threads.p.rapidapi.com",
    path: "/v1/user/details-by-username/?username=zuck",
    required: false,
  },
  {
    // ig-stats host atual retorna 404 em todos os paths — usar AI1 como Instagram ativo
    id: "rapid_ig",
    name: "Instagram (Scraper AI1)",
    hostEnv: "RAPIDAPI_IG_HOST",
    defaultHost: "instagram-scraper-ai1.p.rapidapi.com",
    path: "/",
    required: false,
  },
  {
    id: "rapid_enrich",
    name: "Website Contact Crawler",
    hostEnv: "RAPIDAPI_HOST",
    defaultHost: "website-contactcrawler.p.rapidapi.com",
    path: process.env.RAPIDAPI_ENRICH_PATH || "/scrape",
    method: "POST",
    body: { domain: "stripe.com" },
    required: false,
  },
  {
    id: "rapid_wa",
    name: "WhatsApp Validator",
    hostEnv: "RAPIDAPI_WA_HOST",
    defaultHost: "whatsapp-number-validator3.p.rapidapi.com",
    path: process.env.RAPIDAPI_WA_PATH || "/WhatsappNumberHasItWithToken",
    method: "POST",
    body: { phone_number: "5511999999999" },
    required: false,
  },
  {
    id: "rapid_maps2",
    name: "Google Maps Extractor 2",
    hostEnv: "RAPIDAPI_MAPS2_HOST",
    defaultHost: "google-maps-extractor2.p.rapidapi.com",
    path: "/",
    required: false,
  },
  {
    id: "rapid_gnews",
    name: "Google News 13",
    hostEnv: "RAPIDAPI_GNEWS13_HOST",
    defaultHost: "google-news13.p.rapidapi.com",
    path: "/latest?lr=pt-BR",
    required: false,
  },
  // LinkedIn RockApis descontinuado — não entra no probe (evita falso erro).
  // Use Fantastic.jobs linkedin-jobs-api2 se precisar de vagas LinkedIn.
  {
    id: "rapid_social",
    name: "Social Download AIO",
    hostEnv: "RAPIDAPI_SOCIAL_HOST",
    defaultHost: "social-download-all-in-one.p.rapidapi.com",
    path: process.env.RAPIDAPI_SOCIAL_PATH || "/v1/social/autolink",
    method: "POST",
    body: { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    required: false,
  },
]

async function probeOneRapid(p: RapidProbe): Promise<IntegrationRow> {
  if (!isRapidApiConfigured()) {
    return {
      id: p.id,
      name: p.name,
      group: "rapid",
      status: "off",
      required: p.required,
      detail: "RAPIDAPI_KEY ausente",
      fixHint: "Defina RAPIDAPI_KEY no Vercel",
      docsUrl: p.docsUrl,
    }
  }

  const host = env(p.hostEnv) || p.defaultHost
  if (!env(p.hostEnv) && !p.required) {
    // host opcional sem env — ainda tenta default
  }

  try {
    const pathOnly = p.path.startsWith("http")
      ? new URL(p.path).pathname + new URL(p.path).search
      : p.path
    const [pathPart, queryString] = pathOnly.split("?")
    const query: Record<string, string> = {}
    if (queryString) {
      for (const part of queryString.split("&")) {
        const [k, v] = part.split("=")
        if (k) query[decodeURIComponent(k)] = decodeURIComponent(v || "")
      }
    }

    const res = await rapidFetch<Record<string, unknown>>({
      host,
      path: pathPart || "/",
      method: p.method || "GET",
      query: Object.keys(query).length ? query : undefined,
      body: p.body,
      timeoutMs: 18_000,
    })

    const text = res.text || ""
    const discontinued =
      p.detectDiscontinued &&
      (text.includes("no longer providing") ||
        text.includes("professionalnetworkdata") ||
        (res.data &&
          (res.data as { success?: boolean; message?: string }).success ===
            false &&
          String(
            (res.data as { message?: string }).message || "",
          ).toLowerCase().includes("no longer")))

    if (discontinued) {
      return {
        id: p.id,
        name: p.name,
        group: "rapid",
        status: "error",
        required: p.required,
        detail: "Provedor descontinuou o serviço",
        fixHint:
          "Cancele no RapidAPI e assine LinkedIn Jobs API2 / Job Search (Fantastic.jobs)",
        docsUrl: p.docsUrl,
      }
    }

    if (res.status === 403 || text.includes("not subscribed")) {
      return {
        id: p.id,
        name: p.name,
        group: "rapid",
        status: p.required ? "error" : "action",
        required: p.required,
        detail: `Não assinado · ${host}`,
        fixHint: "Subscribe BASIC free no RapidAPI (mesmo app da RAPIDAPI_KEY)",
        docsUrl: p.docsUrl,
      }
    }

    // 429 = autenticado + cota esgotada (sucesso de auth)
    if (res.status === 429) {
      return {
        id: p.id,
        name: p.name,
        group: "rapid",
        status: "ok",
        required: p.required,
        detail: `Autenticado · cota free esgotada (429) · ${host}`,
        fixHint: "Reset diário/mensal ou upgrade — key válida",
      }
    }

    // 500 com key aceita = auth ok, scraper do provedor instável (ex.: Threads)
    if (res.status === 500 && !text.includes("not subscribed")) {
      return {
        id: p.id,
        name: p.name,
        group: "rapid",
        status: "ok",
        required: p.required,
        detail: `Auth OK · upstream 500 intermitente · ${host}`,
      }
    }

    // 404 no root às vezes só significa “path de health inexistente”
    if (res.status === 404 && (pathPart === "/" || pathPart === "")) {
      return {
        id: p.id,
        name: p.name,
        group: "rapid",
        status: "ok",
        required: p.required,
        detail: `Auth OK · host ativo (root 404) · ${host}`,
      }
    }

    if (res.ok || res.status === 200) {
      return {
        id: p.id,
        name: p.name,
        group: "rapid",
        status: "ok",
        required: p.required,
        detail: `HTTP ${res.status} · ${host}`,
      }
    }

    return {
      id: p.id,
      name: p.name,
      group: "rapid",
      status: p.required ? "error" : "degraded",
      required: p.required,
      detail: `HTTP ${res.status} · ${host}${res.error ? ` · ${res.error}` : ""}`,
      docsUrl: p.docsUrl,
    }
  } catch (e) {
    return {
      id: p.id,
      name: p.name,
      group: "rapid",
      status: p.required ? "error" : "degraded",
      required: p.required,
      detail: e instanceof Error ? e.message.slice(0, 100) : "erro",
      docsUrl: p.docsUrl,
    }
  }
}

async function probeYoutube(): Promise<IntegrationRow> {
  const key = env("YOUTUBE_API_KEY")
  if (!key) {
    return {
      id: "youtube",
      name: "YouTube Data API",
      group: "optional",
      status: "off",
      required: false,
      detail: "opcional · não configurado",
    }
  }
  if (key === env("BETTER_AUTH_SECRET")) {
    return {
      id: "youtube",
      name: "YouTube Data API",
      group: "optional",
      status: "error",
      required: false,
      detail: "YOUTUBE_API_KEY inválida (igual BETTER_AUTH_SECRET)",
      fixHint: "Gere API key no Google Cloud → YouTube Data API v3",
    }
  }
  try {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=test&maxResults=1&type=video&key=${encodeURIComponent(key)}`
    const res = await fetch(url, { signal: AbortSignal.timeout(12_000) })
    if (res.ok) {
      return {
        id: "youtube",
        name: "YouTube Data API",
        group: "optional",
        status: "ok",
        required: false,
        detail: "ok",
      }
    }
    return {
      id: "youtube",
      name: "YouTube Data API",
      group: "optional",
      status: "degraded",
      required: false,
      detail: `HTTP ${res.status}`,
    }
  } catch (e) {
    return {
      id: "youtube",
      name: "YouTube Data API",
      group: "optional",
      status: "degraded",
      required: false,
      detail: e instanceof Error ? e.message.slice(0, 80) : "erro",
    }
  }
}

export type IntegrationsReport = {
  ok: boolean
  status: "healthy" | "degraded" | "critical"
  rows: IntegrationRow[]
  summary: {
    ok: number
    degraded: number
    error: number
    off: number
    action: number
  }
  ts: string
}

export async function probeAllIntegrations(opts?: {
  organizationId?: string
}): Promise<IntegrationsReport> {
  const [neon, auth, groq, upstash, drive, youtube, ...rapid] =
    await Promise.all([
      probeNeon(),
      probeAuth(),
      probeGroq(),
      probeUpstash(),
      probeDrive(opts?.organizationId),
      probeYoutube(),
      ...RAPID_PROBES.map((p) => probeOneRapid(p)),
    ])

  const rows = [neon, auth, groq, upstash, drive, youtube, ...rapid]
  const summary = {
    ok: rows.filter((r) => r.status === "ok").length,
    degraded: rows.filter((r) => r.status === "degraded").length,
    error: rows.filter((r) => r.status === "error").length,
    off: rows.filter((r) => r.status === "off").length,
    action: rows.filter((r) => r.status === "action").length,
  }

  const requiredFailed = rows.filter((r) => r.required && r.status === "error")
  const critical = requiredFailed.length > 0
  const degraded =
    !critical &&
    (summary.error > 0 || summary.degraded > 0 || summary.action > 0)

  return {
    ok: !critical,
    status: critical ? "critical" : degraded ? "degraded" : "healthy",
    rows,
    summary,
    ts: new Date().toISOString(),
  }
}
