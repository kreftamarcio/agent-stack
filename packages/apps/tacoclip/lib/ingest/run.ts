import { createHash } from "node:crypto"
import { and, eq, sql } from "drizzle-orm"
import { hojeSC } from "@/lib/timezone"
import { db } from "@/lib/db"
import { sources, articles, apiCalls, ingestLogs } from "@/lib/db/schema"
import { CATALOG } from "@/lib/catalog"
import {
  fetchRss,
  fetchGoogleNewsSite,
  fetchGoogleNewsQuery,
  fetchGoogleNews13,
  fetchRichNews,
  fetchGdelt,
  fetchYouTube,
  fetchBluesky,
  fetchTwitterSearch,
  type RawArticle,
} from "./adapters"
import { fetchRealTimeNews } from "./adapters-real-time-news"
import { runCascade, describeAttempts } from "./cascade"
import { analyzePendingArticles } from "./analyze"

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// Orçamento diário por fonte/API — limites generosos para APIs gratuitas.
// google_news_query: 96 suporta até 4 execuções/dia com 145 fontes ativas.
const DAILY_BUDGET: Record<string, number> = {
  rss: 96,
  google_news_site: 96,
  google_news_query: 96,
  google_news13: 48, // RapidAPI free — rate limit 429 observado sob burst
  rich_news: 36, // formato {count,news[]} texto completo
  gdelt: 96,
  youtube: 90, // ~9.000 unidades de 10.000/dia (search = 100 unidades)
  bluesky: 200,
  twitter: 48, // RapidAPI twitter-api47
}

// ── Seed idempotente do catálogo (Seção 4) ──────────────────────────────────
// Upsert SEMPRE: novas fontes adicionadas ao catálogo entram automaticamente
// no banco em qualquer execução — nunca dependemos de "banco vazio".
export async function ensureSeeded(): Promise<void> {
  await db
    .insert(sources)
    .values(
      CATALOG.map((s) => ({
        slug: s.slug,
        name: s.name,
        type: s.type,
        region: s.region,
        domain: s.domain ?? null,
        feedUrl: s.feedUrl ?? null,
        query: s.query ?? null,
        isColumnist: s.isColumnist ?? false,
        status: s.status ?? "active",
        statusReason: s.statusReason ?? null,
      })),
    )
    .onConflictDoUpdate({
      target: sources.slug,
      set: {
        name: sql`excluded.name`,
        type: sql`excluded.type`,
        region: sql`excluded.region`,
        domain: sql`excluded.domain`,
        feedUrl: sql`excluded.feed_url`,
        query: sql`excluded.query`,
        isColumnist: sql`excluded.is_columnist`,
        status: sql`case when ${sources.status} = 'ignored' then ${sources.status} else excluded.status end`,
        statusReason: sql`case when ${sources.status} = 'ignored' then ${sources.statusReason} else excluded.status_reason end`,
      },
    })
}

// ── Dedup: hash de (título normalizado + domínio) ──────────────────────────
export function dedupHash(title: string, domain: string): string {
  const normalized = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
  return createHash("sha256").update(`${normalized}|${domain}`).digest("hex")
}

// ── Orçamento: check-and-increment em api_calls ─────────────────────────────
async function withinBudget(api: string, sourceId: number): Promise<boolean> {
  const limit = DAILY_BUDGET[api] ?? 24
  const today = hojeSC()
  const [row] = await db
    .select()
    .from(apiCalls)
    .where(and(eq(apiCalls.api, api), eq(apiCalls.sourceId, sourceId), eq(apiCalls.day, today)))
    .limit(1)
  if (row && row.calls >= limit) return false
  if (row) {
    await db
      .update(apiCalls)
      .set({ calls: row.calls + 1 })
      .where(eq(apiCalls.id, row.id))
  } else {
    await db.insert(apiCalls).values({ api, sourceId, day: today, calls: 1 })
  }
  return true
}

/**
 * Registra uma chamada ao provedor SEM checar limite antes — usado pelo
 * degrau pago da cascata (real_time_news), que já passou pelo check de
 * orçamento agregado dentro de runCascade()/providerBudget() antes de rodar.
 *
 * Existe porque `runAdapter()` (lib/ingest/provider-budget.ts) SÓ classifica
 * o resultado (ok/empty/quota/error) — ele não grava consumo em `api_calls`.
 * Sem este registro, o teto de real_time_news (30/dia, provider-budget.ts)
 * nunca seria debitado e ficaria decorativo: toda checagem futura veria
 * "0 usado hoje", para sempre, não importa quantas vezes a cascata caísse
 * no degrau pago.
 */
async function recordApiCall(api: string, sourceId: number): Promise<void> {
  const today = hojeSC()
  const [row] = await db
    .select()
    .from(apiCalls)
    .where(and(eq(apiCalls.api, api), eq(apiCalls.sourceId, sourceId), eq(apiCalls.day, today)))
    .limit(1)
  if (row) {
    await db
      .update(apiCalls)
      .set({ calls: row.calls + 1 })
      .where(eq(apiCalls.id, row.id))
  } else {
    await db.insert(apiCalls).values({ api, sourceId, day: today, calls: 1 })
  }
}

// ── Descoberta automática de domínios (Seção 4.9) ───────────────────────────
const IGNORED_DISCOVERY_DOMAINS = new Set([
  "news.google.com",
  "youtube.com",
  "bsky.app",
  "globo.com",
  "g1.globo.com",
  "uol.com.br",
  "folha.uol.com.br",
  "estadao.com.br",
  "cnnbrasil.com.br",
  "terra.com.br",
  "msn.com",
  "band.uol.com.br",
  "gov.br",
])

async function discoverDomains(fromCityQueries: RawArticle[]): Promise<number> {
  const known = new Set(
    (await db.select({ domain: sources.domain }).from(sources))
      .map((r) => r.domain)
      .filter(Boolean) as string[],
  )
  let discovered = 0
  const seen = new Set<string>()
  for (const art of fromCityQueries) {
    const d = art.domain
    if (!d || seen.has(d) || known.has(d) || IGNORED_DISCOVERY_DOMAINS.has(d)) continue
    seen.add(d)
    const inserted = await db
      .insert(sources)
      .values({
        slug: `discovered-${d.replace(/\./g, "-")}`,
        name: d,
        type: "google_news_site",
        region: "estadual",
        domain: d,
        status: "discovered",
        statusReason: "Domínio novo encontrado nas queries por cidade — aguardando aprovação em /fontes.",
      })
      .onConflictDoNothing({ target: sources.slug })
      .returning({ id: sources.id })
    if (inserted.length > 0) discovered++
  }
  return discovered
}

// ── Pipeline principal ──────────────────────────────────────────────────────
export type IngestResult = {
  sourcesProcessed: number
  articlesFound: number
  articlesNew: number
  discovered: number
  aiAnalyzed: number
  aiFailed: number
  aiError?: string
  errors: Array<{ source: string; error: string }>
}

export type BatchOptions = { batch: number; batchSize: number }

export async function runIngest(batchOpts?: BatchOptions): Promise<IngestResult> {
  await ensureSeeded()

  let activeSources = await db
    .select()
    .from(sources)
    .where(eq(sources.status, "active"))

  // Particionamento para Hobby plan (60s/função): divide as fontes em batches
  // e processa somente o slice pedido. Sem batchOpts = processa tudo.
  if (batchOpts) {
    const { batch, batchSize } = batchOpts
    activeSources = activeSources.slice(batch * batchSize, (batch + 1) * batchSize)
  }

  const result: IngestResult = {
    sourcesProcessed: 0,
    articlesFound: 0,
    articlesNew: 0,
    discovered: 0,
    aiAnalyzed: 0,
    aiFailed: 0,
    errors: [],
  }
  const discoveryArticles: RawArticle[] = []

  // C2 — CONCORRÊNCIA. Eram 20 workers paralelos. O próprio adaptador do
  // GDELT documenta "~1 req/5s por IP", e medição direta em 30/07/2026
  // mostrou que apenas 2 de 5 chamadas passaram MESMO espaçadas 6s. Com 20
  // simultâneas, a rajada é rejeitada na origem.
  // Agora: 8 workers para o geral (HTTP leve continua rápido) e as fontes
  // com rate limit conhecido saem da fila paralela para uma fila serial.
  const CONCURRENCY = 8
  const RATE_LIMITED_TYPES = new Set(["gdelt"])
  const RATE_LIMITED_DELAY_MS = 8_000
  const queue = activeSources.filter((s) => !RATE_LIMITED_TYPES.has(s.type))
  const serialQueue = activeSources.filter((s) => RATE_LIMITED_TYPES.has(s.type))

  async function worker() {
    while (queue.length > 0) {
      const src = queue.shift()
      if (!src) return
      // Preenchido só quando a cascata (google_news_query) roda — vira
      // ingestLogs.message para dar visibilidade do degrau usado.
      let cascataUsada: string | undefined
      try {
        const ok = await withinBudget(src.type, src.id)
        if (!ok) {
          await db.insert(ingestLogs).values({
            sourceId: src.id,
            sourceName: src.name,
            status: "skipped",
            message: "Orçamento diário da API atingido",
          })
          continue
        }

        let raw: RawArticle[] = []
        if (src.type === "rss" && src.feedUrl) raw = await fetchRss(src.feedUrl)
        else if (src.type === "google_news_site" && src.domain) raw = await fetchGoogleNewsSite(src.domain)
        else if (src.type === "google_news_query" && src.query) {
          // CASCATA (construída em 30/07/2026, ligada aqui agora): tenta
          // Google News RSS (grátis) primeiro; só cai no degrau pago
          // (real_time_news) se o RSS falhar de verdade (quota/erro) — uma
          // resposta genuinamente vazia NÃO aciona o fallback (regra do
          // próprio cascade.ts: gastar cota para receber o mesmo zero não
          // faz sentido). Fallback escolhido é real_time_news, não
          // google-news13, porque a medição de 30/07 mostrou google-news13
          // 6x-31x pior que o RSS — não faz sentido cair para o pior.
          const query = src.query
          const srcId = src.id
          const report = await runCascade(query, [
            {
              provider: "google_news_query",
              available: () => true,
              run: () => fetchGoogleNewsQuery(query),
            },
            {
              provider: "real_time_news",
              available: () =>
                Boolean(process.env.RAPIDAPI_KEY && process.env.RAPIDAPI_RTND_HOST),
              run: async () => {
                // Registra o consumo ANTES de chamar — runCascade já
                // confirmou orçamento disponível; isto é o que faz esse
                // orçamento ser debitado de verdade (ver recordApiCall acima).
                await recordApiCall("real_time_news", srcId)
                return fetchRealTimeNews(query, { maxAgeDays: 45 })
              },
            },
          ])
          raw = report.items
          // Só registra a trilha quando o degrau primário NÃO foi limpo de
          // primeira — senão o log encheria em toda chamada normal, já que
          // `attempts` sempre inclui o real_time_news mesmo quando ele é
          // avaliado e pulado (available()===false).
          if (report.attempts[0]?.kind !== "ok") {
            cascataUsada = describeAttempts(report)
          }
        }
        else if (src.type === "google_news13" && src.query) {
          // query: "search:Santa Catarina" | "latest" | "business" | "technology"
          const q = src.query.trim()
          if (q === "latest" || q === "business" || q === "technology" || q === "world") {
            raw = await fetchGoogleNews13(q, { mode: q as "latest" | "business" | "technology" | "world", lr: "pt-BR" })
          } else if (q.startsWith("search:")) {
            raw = await fetchGoogleNews13(q.slice(7).trim(), { mode: "search", lr: "pt-BR" })
          } else {
            raw = await fetchGoogleNews13(q, { mode: "search", lr: "pt-BR" })
          }
        }
        else if (src.type === "rich_news" && src.query) {
          // Formato { count, news[] } com texto completo — host no env RAPIDAPI_RICHNEWS_HOST
          raw = await fetchRichNews(src.query, { lang: "pt", country: "BR" })
        }
        else if (src.type === "gdelt" && src.query) raw = await fetchGdelt(src.query)
        else if (src.type === "youtube" && src.query) raw = await fetchYouTube(src.query)
        else if (src.type === "bluesky" && src.query) raw = await fetchBluesky(src.query)
        else if (src.type === "twitter" && src.query) {
          raw = await fetchTwitterSearch(src.query)
        }
        else throw new Error(`Fonte mal configurada (tipo ${src.type})`)

        // A3 — INSERT EM LOTE. Antes: 1 insert por artigo dentro de 20
        // workers = até 14.500 idas ao banco por ciclo, com pool de 4
        // conexões. Era o gargalo que estourava os 60s do plano Hobby e
        // fazia só um subconjunto das fontes ser coletado.
        // Agora: 1 insert por fonte, com dedup local antes de ir ao banco.
        let newCount = 0
        if (raw.length > 0) {
          const vistos = new Set<string>()
          const linhas = []
          for (const art of raw) {
            const hash = dedupHash(art.title, art.domain)
            if (vistos.has(hash)) continue // duplicata dentro da própria resposta
            vistos.add(hash)
            linhas.push({
              sourceId: src.id,
              title: art.title,
              url: art.url,
              snippet: art.snippet,
              publishedAt: art.publishedAt,
              domain: art.domain,
              dedupHash: hash,
            })
          }
          if (linhas.length > 0) {
            const inseridos = await db
              .insert(articles)
              .values(linhas)
              .onConflictDoNothing({ target: articles.dedupHash })
              .returning({ id: articles.id })
            newCount = inseridos.length
          }
        }

        if (["google_news_query", "google_news_site", "google_news13", "rich_news", "gdelt"].includes(src.type)) {
          discoveryArticles.push(...raw)
        }

        // A2 — RECONCILIAÇÃO. Era `articleCount + newCount`: só somava, nunca
        // corrigia. Artigo apagado ou fonte reprocessada faziam o número
        // divergir para sempre (medido na UI: OCP News 878 no dashboard vs
        // 867 na tela de fontes). Agora deriva do COUNT real da tabela.
        await db
          .update(sources)
          .set({
            lastFetchedAt: new Date(),
            lastError: null,
            articleCount: sql`(select count(*)::int from ${articles} where ${articles.sourceId} = ${src.id})`,
          })
          .where(eq(sources.id, src.id))
        await db.insert(ingestLogs).values({
          sourceId: src.id,
          sourceName: src.name,
          status: "ok",
          articlesFound: raw.length,
          articlesNew: newCount,
          ...(cascataUsada ? { message: cascataUsada } : {}),
        })

        result.sourcesProcessed++
        result.articlesFound += raw.length
        result.articlesNew += newCount
      } catch (err) {
        // Falha isolada por fonte (Seção 4): registra e segue
        const message = err instanceof Error ? err.message : String(err)
        result.errors.push({ source: src.name, error: message })
        await db
          .update(sources)
          .set({ lastFetchedAt: new Date(), lastError: message })
          .where(eq(sources.id, src.id))
        await db.insert(ingestLogs).values({
          sourceId: src.id,
          sourceName: src.name,
          status: "error",
          message,
        })
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()))

  // Fila SERIAL para provedores com rate limit por IP (GDELT).
  // Um item por vez, com pausa REAL entre chamadas — a medição de 30/07/2026
  // mostrou que 6s de espaço ainda deixava 3 de 5 chamadas em 429, então o
  // intervalo aqui é maior que o "~1 req/5s" que a doc do GDELT recomenda.
  if (serialQueue.length > 0) {
    for (const src of serialQueue) {
      queue.push(src)
      await worker()
      await sleep(RATE_LIMITED_DELAY_MS)
    }
  }

  result.discovered = await discoverDomains(discoveryArticles)

  // Pipeline de IA em lote — degrada para pending_analysis se indisponível
  const ai = await analyzePendingArticles()
  result.aiAnalyzed = ai.analyzed
  result.aiFailed = ai.failed
  result.aiError = ai.error

  return result
}
