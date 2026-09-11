import { generateText } from "ai"
import { z } from "zod"
import { eq, inArray, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { articles, articleAnalysis, sources } from "@/lib/db/schema"
import { CATEGORIES, VEHICLE_NAMES } from "@/lib/catalog"
import {
  getAnalyzeModelId,
  getChatModel,
  getAnalyzeModel,
  withGroqKeyRotation,
} from "@/lib/ai/groq"
import { analyzeBatchLocal } from "@/lib/ingest/local-analysis"

// Lazy: não fixar provider na importação (env Next carrega depois do bundling).
export function CHAT_MODEL() {
  return getChatModel()
}
export function ANALYZE_MODEL() {
  return getAnalyzeModel()
}

// Compat: quem importa CHAT_MODEL como valor — reexport getters via Proxy
// Preferir getChatModel() / getAnalyzeModel() em código novo.

// ── Schemas ───────────────────────────────────────────────────────────────────
const AnalysisItemSchema = z.object({
  articleId: z.number(),
  sentiment: z.enum(["positivo", "neutro", "negativo"]),
  sentimentScore: z.number().min(-1).max(1),
  summary: z.string().max(140),
  category: z.enum(CATEGORIES),
  people: z.array(z.string()).max(6),
  organizations: z.array(z.string()).max(6),
  cities: z.array(z.string()).max(6),
  crossCitations: z.array(z.string()).max(4),
  relevance: z.number().int().min(0).max(10),
})

const BatchSchema = z.object({
  analyses: z.array(AnalysisItemSchema),
})

// ── Parse tolerante da saída do LLM (Groq não suporta json_schema estrito) ──
// Coage tipos, aplica limites e usa defaults seguros em campo malformado —
// aceita o máximo possível sem inventar conteúdo (só normaliza formato).
const LenientItemSchema = z.object({
  articleId: z.coerce.number(),
  sentiment: z.enum(["positivo", "neutro", "negativo"]).catch("neutro"),
  sentimentScore: z.coerce
    .number()
    .catch(0)
    .transform((n) => Math.max(-1, Math.min(1, n))),
  summary: z
    .string()
    .catch("")
    .transform((s) => s.slice(0, 140)),
  category: z.enum(CATEGORIES).catch(CATEGORIES[0]),
  people: z.array(z.string()).catch([]).transform((a) => a.slice(0, 6)),
  organizations: z.array(z.string()).catch([]).transform((a) => a.slice(0, 6)),
  cities: z.array(z.string()).catch([]).transform((a) => a.slice(0, 6)),
  crossCitations: z.array(z.string()).catch([]).transform((a) => a.slice(0, 4)),
  relevance: z.coerce
    .number()
    .catch(0)
    .transform((n) => Math.max(0, Math.min(10, Math.round(n)))),
})
const LenientBatchSchema = z.object({
  analyses: z.array(LenientItemSchema).catch([]),
})

/** Extrai e valida o JSON da resposta do LLM (cerca markdown, texto extra). */
function parseAnalysesJson(text: string): z.infer<typeof LenientBatchSchema> {
  let t = text.trim()
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fence?.[1]) t = fence[1].trim()
  const start = t.indexOf("{")
  const end = t.lastIndexOf("}")
  if (start === -1 || end <= start) throw new Error("LLM não retornou JSON")
  const parsed: unknown = JSON.parse(t.slice(start, end + 1))
  const lenient = LenientBatchSchema.safeParse(parsed)
  if (!lenient.success) {
    throw new Error(`JSON fora do contrato: ${lenient.error.issues[0]?.message ?? "inválido"}`)
  }
  if (lenient.data.analyses.length === 0) throw new Error("JSON sem analyses[]")
  return lenient.data
}

// Lotes de 15 artigos = melhor throughput com 70b. Se rate limit, cai no catch
// e registra o erro — os artigos ficam pending para a próxima execução.
const BATCH_SIZE = 15

// Trunca snippet para reduzir tokens de entrada (~40% menos por artigo)
const truncate = (s: string | null, max = 120) =>
  s ? (s.length > max ? s.slice(0, max) + "…" : s) : ""

/** Converte erros técnicos em mensagens acionáveis em PT-BR. */
export function friendlyAiError(raw: string): string {
  if (raw.includes("rate_limit") || raw.includes("429")) {
    return "Limite de requisições atingido. Aguarde alguns minutos e tente novamente."
  }
  if (raw.includes("auth") || raw.includes("401") || raw.includes("quota") || raw.includes("unauthorized")) {
    return "Serviço de inteligência artificial temporariamente indisponível. Por favor, tente novamente em alguns instantes."
  }
  if (raw.includes("model_not_found") || raw.includes("404")) {
    return "Modelo de IA não encontrado. Por favor, tente novamente."
  }
  return "Ocorreu um erro ao processar sua solicitação. Tente novamente."
}

export type AnalysisQueueStats = {
  pending: number
  analyzed: number
  failed: number
  total: number
  coveragePct: number
}

/** Contagens reais da fila de análise (fonte da verdade no Neon). */
export async function getAnalysisQueueStats(): Promise<AnalysisQueueStats> {
  const rows = await db
    .select({
      status: articles.analysisStatus,
      n: sql<number>`count(*)::int`,
    })
    .from(articles)
    .groupBy(articles.analysisStatus)

  let pending = 0
  let analyzed = 0
  let failed = 0
  let total = 0
  for (const r of rows) {
    const n = Number(r.n) || 0
    total += n
    if (r.status === "pending_analysis") pending = n
    else if (r.status === "analyzed") analyzed = n
    else if (r.status === "failed") failed = n
  }
  const coveragePct =
    total > 0 ? Math.round((analyzed / total) * 1000) / 10 : 0
  return { pending, analyzed, failed, total, coveragePct }
}

/**
 * Recoloca em pending_analysis os N artigos analisados mais recentes, para
 * reprocessar com o LLM (ex.: após corrigir o modo json ou trocar de modelo).
 * Aditivo e reversível — não apaga análises; a próxima análise sobrescreve.
 */
export async function requeueRecentAnalyzed(limit: number): Promise<number> {
  const n = Math.max(1, Math.min(limit, 500))
  const rows = await db
    .select({ id: articles.id })
    .from(articles)
    .where(eq(articles.analysisStatus, "analyzed"))
    .orderBy(sql`${articles.createdAt} desc`)
    .limit(n)
  const ids = rows.map((r) => r.id)
  if (ids.length === 0) return 0
  await db
    .update(articles)
    .set({ analysisStatus: "pending_analysis" })
    .where(inArray(articles.id, ids))
  return ids.length
}

/**
 * Recoloca em pending os N artigos mais recentes DOS MONITORES TACO
 * (sources.slug like 'taco-%') — para passar a clipagem da carteira pelo
 * funil e popular taco_article_matches. Aditivo e reversível.
 */
export async function requeueTacoMonitorArticles(limit: number): Promise<number> {
  const n = Math.max(1, Math.min(limit, 1000))
  const rows = await db
    .select({ id: articles.id })
    .from(articles)
    .innerJoin(sources, eq(articles.sourceId, sources.id))
    .where(sql`${sources.slug} like 'taco-%' and ${articles.analysisStatus} = 'analyzed'`)
    .orderBy(sql`${articles.createdAt} desc`)
    .limit(n)
  const ids = rows.map((r) => r.id)
  if (ids.length === 0) return 0
  await db
    .update(articles)
    .set({ analysisStatus: "pending_analysis" })
    .where(inArray(articles.id, ids))
  return ids.length
}

export type AnalyzeBatchResult = {
  analyzed: number
  failed: number
  error?: string
  /** Artigos que ainda restam com pending_analysis após este lote */
  remaining: number
  /** Tamanho do lote solicitado */
  batchSize: number
  /** Modelo usado (sem expor chaves) */
  model: string
  /** MÓDULO 3 — métricas do funil determinístico (economia de tokens) */
  funnel?: {
    enabled: boolean
    total: number
    deep: number
    light: number
    quarantined: number
    tokensEstimatedFull: number
    tokensRouted: number
    tokensSavedPct: number
  }
}

/**
 * Analisa artigos pendentes em lotes com generateObject via Groq.
 * Fallback: artigos permanecem pending_analysis e podem ser reanalisados.
 * Em serverless (Hobby 60s) chamar em chunks (~45–90) em loop no client.
 */
export async function analyzePendingArticles(
  maxArticles = 50,
): Promise<AnalyzeBatchResult> {
  const pending = await db.query.articles.findMany({
    where: (a, { eq }) => eq(a.analysisStatus, "pending_analysis"),
    orderBy: (a, { desc }) => desc(a.createdAt),
    limit: maxArticles,
  })
  if (pending.length === 0) {
    const stats = await getAnalysisQueueStats()
    return {
      analyzed: 0,
      failed: 0,
      remaining: stats.pending,
      batchSize: maxArticles,
      model: getAnalyzeModelId(),
    }
  }

  let analyzed = 0
  let failed = 0
  let lastError: string | undefined

  // ── MÓDULO 3: funil determinístico (0 tokens) ANTES do LLM ────────────────
  // Portfolio match → LLM pleno; genérico ambíguo → quarentena; sem match →
  // heurística local. Falha do funil → TUDO vai ao LLM (cobertura primeiro).
  // Desligável via FUNNEL_DISABLED=true.
  let deepPending = pending
  let lightPending: typeof pending = []
  let funnelInfo: AnalyzeBatchResult["funnel"] = undefined
  if (process.env.FUNNEL_DISABLED !== "true") {
    try {
      const { routePendingByFunnel } = await import("@/lib/clipping-intel/funnel")
      const routed = await routePendingByFunnel(
        pending.map((a) => ({
          id: a.id,
          title: a.title,
          snippet: a.snippet,
          domain: a.domain,
          url: a.url,
          publishedAt: a.publishedAt,
        })),
      )
      deepPending = pending.filter((a) => routed.deepIds.has(a.id))
      lightPending = pending.filter((a) => !routed.deepIds.has(a.id))
      funnelInfo = { enabled: true, ...routed.stats }
    } catch (e) {
      console.warn(
        "[funnel] falhou — roteando TUDO para LLM (cobertura primeiro):",
        e instanceof Error ? e.message.slice(0, 120) : e,
      )
      deepPending = pending
      lightPending = []
      funnelInfo = undefined
    }
  }

  // Sem-match → heurística local imediata (0 tokens, cobertura mantida)
  if (lightPending.length > 0) {
    for (let i = 0; i < lightPending.length; i += BATCH_SIZE) {
      const b = lightPending.slice(i, i + BATCH_SIZE)
      const ids = new Set(b.map((a) => a.id))
      const loc = analyzeBatchLocal(b)
      const n = await persistItems(loc, ids)
      analyzed += n
      failed += b.length - n
    }
  }

  // System prompt compacto — cada token economizado aqui multiplica por N lotes.
  // Contrato JSON explícito (Groq: json_object via prompt; validação Zod local).
  const SYSTEM = [
    "Analista sênior de clipagem jornalística de SC.",
    'Responda APENAS com JSON válido, sem markdown e sem texto extra, no formato exato: {"analyses":[{"articleId":number,"sentiment":"positivo"|"neutro"|"negativo","sentimentScore":number(-1..1),"summary":string(<=130 chars),"category":string,"people":string[],"organizations":string[],"cities":string[],"crossCitations":string[],"relevance":number(0..10)}]} — um item por articleId de entrada.',
    `category deve ser uma destas: ${CATEGORIES.join(" | ")}.`,
    "Priorize qualidade editorial: fato verificável, fonte original/regional confiável, impacto público e recorte de Santa Catarina.",
    "summary: lead jornalístico em 1 frase ≤130 chars PT-BR, sem opinião e sem inventar dado ausente.",
    "cities: só cidades de SC citadas no texto. relevance 8-10 só para notícia recente, regional, substancial e acionável para cliente/agência.",
    "Penalize agregadores, social sem checagem, opinião/coluna, publicidade, título genérico ou snippet pobre.",
    `crossCitations: sinais editoriais/veículos relacionados; preferir: ${VEHICLE_NAMES.slice(0, 20).join(", ")}.`,
  ].join(" ")

  let usedModel = getAnalyzeModelId()

  async function persistItems(
    items: Array<{
      articleId: number
      sentiment: string
      sentimentScore: number
      summary: string
      category: string
      people: string[]
      organizations: string[]
      cities: string[]
      crossCitations: string[]
      relevance: number
    }>,
    validIds: Set<number>,
  ): Promise<number> {
    const doneIds: number[] = []
    for (const item of items) {
      if (!validIds.has(item.articleId)) continue
      await db
        .insert(articleAnalysis)
        .values({
          articleId: item.articleId,
          sentiment: item.sentiment,
          sentimentScore: item.sentimentScore,
          summary: item.summary.slice(0, 140),
          category: item.category,
          people: item.people,
          organizations: item.organizations,
          cities: item.cities,
          crossCitations: item.crossCitations,
          relevance: item.relevance,
        })
        .onConflictDoNothing({ target: articleAnalysis.articleId })
      doneIds.push(item.articleId)
    }
    if (doneIds.length > 0) {
      await db
        .update(articles)
        .set({ analysisStatus: "analyzed" })
        .where(inArray(articles.id, doneIds))
    }
    return doneIds.length
  }

  for (let i = 0; i < deepPending.length; i += BATCH_SIZE) {
    const batch = deepPending.slice(i, i + BATCH_SIZE)
    const validIds = new Set(batch.map((a) => a.id))
    try {
      const batchPrompt = batch
        .map(
          (a) =>
            `id:${a.id} título:"${truncate(a.title, 100)}" trecho:"${truncate(a.snippet)}" domínio:${a.domain}`,
        )
        .join("\n")

      // generateText + contrato JSON + parse Zod tolerante (retry 1x).
      // Groq não suporta json_schema estrito do generateObject; json_object é
      // pedido via providerOptions (ignorado sem suporte — o parse é a garantia).
      async function runLlmBatch(extraInstruction?: string) {
        const { text } = await withGroqKeyRotation(async (provider) =>
          generateText({
            model: provider(getAnalyzeModelId()),
            system: extraInstruction ? `${SYSTEM} ${extraInstruction}` : SYSTEM,
            prompt: batchPrompt,
            maxOutputTokens: 2000,
            providerOptions: {
              groq: { responseFormat: { type: "json_object" } },
            },
          }),
        )
        return parseAnalysesJson(text)
      }

      let object: z.infer<typeof LenientBatchSchema>
      try {
        object = await runLlmBatch()
      } catch {
        // retry único com instrução reforçada antes de cair no fallback
        object = await runLlmBatch(
          "IMPORTANTE: a resposta anterior falhou na validação. Responda somente o objeto JSON puro, iniciando com { e terminando com }.",
        )
      }

      const n = await persistItems(object.analyses, validIds)
      analyzed += n
      failed += batch.length - n
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err)
      // Causa real truncada p/ diagnóstico (erros do Groq/SDK não contêm a chave)
      const rawShort = raw.replace(/\s+/g, " ").slice(0, 200)
      lastError = friendlyAiError(raw)

      // Fallback local para QUALQUER erro de análise (auth/quota/schema/modelo/
      // rede) — a fila NUNCA pode travar com cobertura zero (meta ZERO-MISS).
      // Só é desligado se AI_LOCAL_FALLBACK=false explicitamente.
      const allowLocal = process.env.AI_LOCAL_FALLBACK !== "false"

      if (allowLocal) {
        const local = analyzeBatchLocal(batch)
        const n = await persistItems(local, validIds)
        analyzed += n
        failed += batch.length - n
        usedModel = "local-heuristic"
        lastError = `Análise local ativa (heurística) — causa Groq: ${rawShort}`
        // Continua os próximos lotes em modo local (sem re-tentar Groq a cada 15)
        for (let j = i + BATCH_SIZE; j < deepPending.length; j += BATCH_SIZE) {
          const b2 = deepPending.slice(j, j + BATCH_SIZE)
          const ids2 = new Set(b2.map((a) => a.id))
          const loc2 = analyzeBatchLocal(b2)
          const n2 = await persistItems(loc2, ids2)
          analyzed += n2
          failed += b2.length - n2
        }
        break
      }

      failed += batch.length
      if (
        lastError.includes("indisponível") ||
        lastError.includes("temporariamente") ||
        lastError.includes("Limite de requisições")
      ) {
        failed = pending.length - analyzed
        break
      }
    }
  }

  const stats = await getAnalysisQueueStats()
  return {
    analyzed,
    failed,
    error: lastError,
    remaining: stats.pending,
    batchSize: maxArticles,
    model: usedModel,
    funnel: funnelInfo,
  }
}
