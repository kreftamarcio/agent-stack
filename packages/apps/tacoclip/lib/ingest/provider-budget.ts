/**
 * Orçamento de cota POR PROVEDOR — pré-requisito da cascata de fallback.
 *
 * ── O PROBLEMA QUE ISTO CORRIGE (achado C1 da auditoria) ────────────────────
 *
 * `withinBudget()` em run.ts conta por (api, sourceId, day):
 *
 *     .where(and(eq(apiCalls.api, api), eq(apiCalls.sourceId, sourceId), ...))
 *
 * Ou seja, `gdelt: 96` significa 96 chamadas POR FONTE, por dia. Com ~47
 * fontes GDELT no catálogo, o teto real é ~4.512 chamadas/dia. Mas GDELT e
 * RapidAPI limitam POR CHAVE/IP, não por fonte. É por isso que dá 429 mesmo
 * com o contador "dentro do orçamento".
 *
 * Aqui o orçamento é agregado: SUM(calls) de TODAS as fontes do provedor no
 * dia. Sem alteração de schema — usa a mesma tabela api_calls, só muda a
 * pergunta feita a ela.
 *
 * ── POR QUE ISTO É PRÉ-REQUISITO DA CASCATA ─────────────────────────────────
 *
 * Cascata precisa responder "quanto sobrou do provedor X hoje?" antes de
 * tentar. Sobre o contador por-fonte, ela chamaria um provedor já esgotado e
 * levaria 429 — exatamente o que deveria evitar.
 */
import { and, eq, sum } from "drizzle-orm"
import { db } from "@/lib/db"
import { apiCalls } from "@/lib/db/schema"
import { hojeSC } from "@/lib/timezone"

/**
 * Teto DIÁRIO POR PROVEDOR (não por fonte).
 *
 * Valores conservadores por design: em free tier, estourar a cota para a
 * coleta inteira. É melhor coletar menos e sempre, que coletar tudo e parar.
 */
export const PROVIDER_BUDGET: Record<string, number> = {
  // Sem cota conhecida — não exige chave, sem limite HTTP observado.
  // Medido em 30/07/2026: 16 municípios, todos HTTP 200, 1.387 itens.
  google_news_query: 100_000,
  google_news_site: 100_000,
  rss: 100_000,

  // GDELT: a doc recomenda ~1 req/5s por IP. Medição direta em 30/07/2026:
  // apenas 2 de 5 chamadas passaram MESMO espaçadas 6s. Teto baixo.
  gdelt: 60,

  // YouTube Data API v3: 10.000 unidades/dia; search custa 100 → 100 buscas.
  // Reservamos 90 para deixar margem a outras chamadas.
  youtube: 90,

  // RapidAPI — TODOS dividem a mesma RAPIDAPI_KEY e o mesmo plano.
  // Somados devem caber no plano, senão um esgota o outro.
  google_news13: 40,
  rich_news: 30,
  real_time_news: 30,
  news_api14: 30,
  twitter: 20,

  // Bluesky: API pública. Medição no sistema: 4 fontes, 0 artigos —
  // teto baixo porque não há retorno observado.
  bluesky: 50,

  // Querido Diário (OKBR): diários oficiais municipais. API pública SEM
  // chave, sem cota documentada — verificado live em 30/07/2026 (healthy,
  // v0.19.0; 79/79 municípios do catálogo cobertos). Teto de cortesia:
  // é infraestrutura cívica mantida por doação.
  querido_diario: 200,
}

/** Quanto o provedor já consumiu hoje, somando TODAS as suas fontes. */
export async function providerUsedToday(provider: string): Promise<number> {
  const [row] = await db
    .select({ total: sum(apiCalls.calls) })
    .from(apiCalls)
    .where(and(eq(apiCalls.api, provider), eq(apiCalls.day, hojeSC())))
  return Number(row?.total ?? 0)
}

export type BudgetState = {
  provider: string
  used: number
  limit: number
  remaining: number
  exhausted: boolean
}

export async function providerBudget(provider: string): Promise<BudgetState> {
  const limit = PROVIDER_BUDGET[provider]
  if (limit === undefined) {
    // Fallback silencioso é o achado M3. Aqui é EXPLÍCITO: provedor não
    // declarado é tratado como esgotado, e o log diz por quê. Adaptador novo
    // não entra em produção com cota arbitrária.
    console.warn(
      `[budget] provedor "${provider}" não está em PROVIDER_BUDGET — ` +
        `tratado como esgotado. Declare o teto antes de usar.`,
    )
    return { provider, used: 0, limit: 0, remaining: 0, exhausted: true }
  }
  const used = await providerUsedToday(provider)
  const remaining = Math.max(0, limit - used)
  return { provider, used, limit, remaining, exhausted: remaining <= 0 }
}

/** Estado de todos os provedores — alimenta /api/health e /integracoes. */
export async function allProviderBudgets(): Promise<BudgetState[]> {
  const out = await Promise.all(
    Object.keys(PROVIDER_BUDGET).map((p) => providerBudget(p)),
  )
  return out.sort((a, b) => a.remaining - b.remaining)
}

// ════════════════════════════════════════════════════════════════════════════
// RESULTADO TIPADO DE COLETA — corrige o achado A1 da auditoria
// ════════════════════════════════════════════════════════════════════════════
/**
 * Hoje os adaptadores são inconsistentes: 6 pontos fazem `throw` e 11 fazem
 * `return []`. Consequência medida: falha de cota do GDELT aparecia no log
 * como `status: "ok"` com `articlesFound: 0` — indistinguível de "a fonte
 * genuinamente não tem nada".
 *
 * Foi o que deixou ~45 monitores GDELT mudos sem ninguém perceber.
 *
 * Com este tipo, o orquestrador distingue os quatro casos e a cascata sabe
 * QUANDO vale tentar o próximo provedor:
 *   · empty  → a fonte respondeu e não há nada. NÃO tenta fallback.
 *   · quota  → cota esgotada. TENTA fallback.
 *   · error  → falha real. TENTA fallback.
 */
export type FetchOutcome<T> =
  | { kind: "ok"; provider: string; items: T[]; ms: number }
  | { kind: "empty"; provider: string; ms: number }
  | { kind: "quota"; provider: string; detail: string; ms: number }
  | { kind: "error"; provider: string; detail: string; ms: number }
  | { kind: "skipped"; provider: string; reason: "budget" | "not_configured" }

/** Um HTTP 429 ou mensagem de cota deve virar `quota`, nunca `error`. */
export function isQuotaSignal(e: unknown): boolean {
  const msg = (e instanceof Error ? e.message : String(e)).toLowerCase()
  return (
    msg.includes("429") ||
    msg.includes("too many requests") ||
    msg.includes("quota") ||
    msg.includes("rate limit") ||
    msg.includes("exceeded")
  )
}

/**
 * Envelopa um adaptador cru (que pode lançar OU devolver []) no resultado
 * tipado. Permite adotar a cascata sem reescrever os 9 adaptadores existentes.
 */
export async function runAdapter<T>(
  provider: string,
  fn: () => Promise<T[]>,
): Promise<FetchOutcome<T>> {
  const t0 = Date.now()
  try {
    const items = await fn()
    const ms = Date.now() - t0
    if (items.length === 0) return { kind: "empty", provider, ms }
    return { kind: "ok", provider, items, ms }
  } catch (e) {
    const ms = Date.now() - t0
    const detail = e instanceof Error ? e.message.slice(0, 200) : String(e).slice(0, 200)
    return isQuotaSignal(e)
      ? { kind: "quota", provider, detail, ms }
      : { kind: "error", provider, detail, ms }
  }
}
