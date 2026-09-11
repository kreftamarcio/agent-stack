/**
 * MÓDULO 3 — Funil determinístico de afunilamento (economia de tokens).
 *
 * Princípio: MESMA COBERTURA + menos contexto irrelevante + mais regras
 * determinísticas + roteamento de modelos = menor custo SEM aumentar miss rate.
 *
 * Estágio 0 (zero tokens): matching determinístico artigo ↔ entidades ativas
 * da carteira (nome/alias com fronteira de palavra, normalizado sem acento).
 *  - Match não-genérico (direct/alias)      → needs_deep_analysis (LLM pleno)
 *  - Match INDIRETO (pessoa/organização do perfil — INDIRECT_CLIP §18, com a
 *    regra de dupla entidade do §15) → needs_deep_analysis (LLM pleno)
 *  - Genérico + contexto do perfil no texto → context_gated → LLM pleno
 *  - Genérico SEM contexto                  → QUARENTENA (nunca descartar)
 *  - Sem match                              → análise heurística local (0 tokens)
 * Falha do funil → TUDO vai ao LLM (cobertura primeiro; economia é bônus).
 *
 * Sinal territorial (§20, via lib/tacoclip/territorial): ajusta o score
 * determinístico (aceito +12 · revisão 0 · sem vínculo −12, clamp 0..100).
 * Desligável com FUNNEL_TERRITORIAL_DISABLED=true. Enforcement opcional
 * (FUNNEL_TERRITORIAL_ENFORCE=true): match de carteira SEM vínculo com SC vai
 * para QUARENTENA com evidência — nunca descarte cego. Nasce DESLIGADO.
 * sourceRegion É resolvido por domínio (lib/tacoclip/source-region.ts, só
 * fontes com domain no CATALOG); sourceCity não existe no catálogo, então o
 * ramo hiperlocal (3d) do validador segue inalcançável — por isso o default
 * conservador do enforcement.
 *
 * Valoração: score editorial determinístico 0-100 transparente. Conversão BRL
 * SÓ se VALUATION_BRL_PER_POINT estiver configurado — nunca inventar R$.
 */
import { and, eq, inArray, isNull } from "drizzle-orm"
import { db } from "@/lib/db"
import {
  tacoEntities,
  tacoEntityAliases,
  tacoArticleMatches,
  classificationQuarantine,
  agentExecutionLogs,
} from "@/lib/db/schema-intel"
import { strictKey } from "./normalize"
import { resolveOrganization } from "./reconcile"
import { validarTerritorio } from "@/lib/tacoclip/territorial"
import { resolveSourceRegion } from "@/lib/tacoclip/source-region"

export type FunnelArticle = {
  id: number
  title: string
  snippet: string | null
  domain: string
  url: string
  publishedAt: Date | null
}

export type FunnelCandidate = {
  entityId: string
  name: string
  matchType: "direct" | "alias" | "indirect" | "context_gated"
  matchedTerm: string
  /** Termo negativo/homônimo (§10.4) que forçou quarentena. */
  negatedBy?: string
}

export type FunnelDecision = {
  articleId: number
  selectedClientCandidates: FunnelCandidate[]
  deterministicScore: number
  classification:
    | "portfolio_match"
    | "ambiguous_generic"
    | "negative_anchor"
    | "territorial_review"
    | "no_match"
  needsDeepAnalysis: boolean
  needsHumanReview: boolean
  /** §20 — veredicto territorial determinístico (null quando desligado). */
  territorial: {
    decisao: "aceito" | "revisao_humana" | "descartado"
    motivo: string
    factLocation: string | null
    region: string | null
  } | null
  valuation: { score: number; brl: number | null; basis: string }
}

export type FunnelStats = {
  total: number
  deep: number
  light: number
  quarantined: number
  cacheStatus: "hit" | "miss"
  tokensEstimatedFull: number
  tokensRouted: number
  tokensSavedPct: number
}

type IndexEntry = {
  id: string
  name: string
  generic: boolean
  priority: number
  terms: Array<{ term: string; key: string; type: "direct" | "alias" }>
  /** Aliases PENDENTES (§7: sem confirmação não aprovam — hit → quarentena) */
  pendingTerms: Array<{ term: string; key: string }>
  /**
   * §15.6 INDIRECT_CLIP: pessoas e organizações do perfil como âncoras de
   * aprovação INDIRETA. Sempre roteiam ao LLM pleno — nunca aprovação final
   * sozinhas. Gate anti-ruído no build do índice (multi-palavra ≥5 / única ≥6).
   */
  indirectTerms: Array<{ term: string; key: string }>
  contexts: string[]
  negatives: string[] // §10.4: homônimo/termo negativo confirmado → quarentena
}

// Cache do índice da carteira POR ORGANIZAÇÃO (antes: cache único que ignorava
// orgParam dentro do TTL — com 2+ tenants devolveria a carteira de outra org).
const indexCache = new Map<string, { orgId: string; at: number; entries: IndexEntry[] }>()
const INDEX_TTL_MS = 5 * 60 * 1000

/** Invalida o cache do índice — chamar após editar entidades/aliases da carteira. */
export function invalidatePortfolioIndex(): void {
  indexCache.clear()
}

export async function loadPortfolioIndex(orgParam?: string | null, forceFresh = false): Promise<{
  orgId: string
  entries: IndexEntry[]
  cacheStatus: "hit" | "miss"
}> {
  const cacheKey = orgParam ?? "__default__"
  const cached = indexCache.get(cacheKey)
  if (!forceFresh && cached && Date.now() - cached.at < INDEX_TTL_MS) {
    return { orgId: cached.orgId, entries: cached.entries, cacheStatus: "hit" }
  }
  const { org } = await resolveOrganization(orgParam)
  if (!org) throw new Error("Organização não resolvida para o funil")

  const ents = await db
    .select()
    .from(tacoEntities)
    .where(
      and(
        eq(tacoEntities.organizationId, org.id),
        eq(tacoEntities.status, "active"),
        isNull(tacoEntities.deletedAt),
      ),
    )
  const ids = ents.map((e) => e.id)
  const aliases = ids.length
    ? await db.select().from(tacoEntityAliases).where(inArray(tacoEntityAliases.entityId, ids))
    : []
  const aliasBy = new Map<string, Array<{ alias: string; status: string }>>()
  for (const a of aliases) {
    const arr = aliasBy.get(a.entityId) ?? []
    arr.push({ alias: a.alias, status: a.status })
    aliasBy.set(a.entityId, arr)
  }

  const entries: IndexEntry[] = ents.map((e) => {
    const allAliases = aliasBy.get(e.id) ?? []
    const terms: IndexEntry["terms"] = [
      { term: e.officialName, key: strictKey(e.officialName), type: "direct" as const },
      // §7: só alias CONFIRMADO vira âncora de aprovação
      ...allAliases
        .filter((a) => a.status === "confirmed")
        .map((a) => ({ term: a.alias, key: strictKey(a.alias), type: "alias" as const })),
    ].filter((t) => t.key.length >= 3)
    const pendingTerms = allAliases
      .filter((a) => a.status !== "confirmed")
      .map((a) => ({ term: a.alias, key: strictKey(a.alias) }))
      .filter((t) => t.key.length >= 3)
    const anchorKeys = new Set(terms.map((t) => t.key))
    // §15.6: porta-voz/artista/parceiro/organização do perfil = âncora indireta.
    // Gate anti-ruído: multi-palavra ≥5 chars ou palavra única ≥6 — "Green"
    // isolado NÃO passa; termo idêntico ao nome/alias é deduplicado.
    const indirectTerms = [
      ...((e.people as string[]) ?? []),
      ...((e.relatedOrganizations as string[]) ?? []),
    ]
      .map((t) => ({ term: t, key: strictKey(t) }))
      .filter(
        (t) =>
          (t.key.includes(" ") ? t.key.length >= 5 : t.key.length >= 6) &&
          !anchorKeys.has(t.key),
      )
    const contexts = [
      ...((e.targetCities as string[]) ?? []),
      ...((e.people as string[]) ?? []),
      ...((e.primaryThemes as string[]) ?? []),
      ...((e.secondaryThemes as string[]) ?? []),
      ...((e.relatedOrganizations as string[]) ?? []),
      ...((e.positiveTerms as string[]) ?? []), // âncoras positivas §7 valem como contexto
    ]
      .map(strictKey)
      .filter((k) => k.length >= 4)
    const negatives = ((e.negativeTerms as string[]) ?? [])
      .map(strictKey)
      .filter((k) => k.length >= 4)
    return {
      id: e.id,
      name: e.displayName,
      generic: e.isGenericName,
      priority: e.monitoringPriority,
      terms,
      pendingTerms,
      indirectTerms,
      contexts,
      negatives,
    }
  })

  indexCache.set(cacheKey, { orgId: org.id, at: Date.now(), entries })
  return { orgId: org.id, entries, cacheStatus: "miss" }
}

function paddedText(a: FunnelArticle): string {
  return ` ${strictKey(`${a.title} ${a.snippet ?? ""}`)} `
}

function hasKey(padded: string, key: string): boolean {
  return padded.includes(` ${key} `)
}

/** ~4 chars/token (PT-BR aproximado) — estimativa determinística p/ métricas. */
export function estimateTokens(a: FunnelArticle): number {
  const chars = Math.min(a.title.length, 100) + Math.min(a.snippet?.length ?? 0, 120) + 30
  return Math.ceil(chars / 4)
}

function recencyPoints(publishedAt: Date | null): number {
  if (!publishedAt) return 0
  const ageH = (Date.now() - publishedAt.getTime()) / 36e5
  if (ageH <= 48) return 20
  if (ageH <= 168) return 10
  return 0
}

const MATCH_POINTS: Record<FunnelCandidate["matchType"], number> = {
  direct: 40,
  alias: 35,
  indirect: 30,
  context_gated: 25,
}

/** Decide um artigo contra o índice da carteira (0 tokens, puro determinismo). */
export function decideArticle(a: FunnelArticle, entries: IndexEntry[]): FunnelDecision {
  const padded = paddedText(a)
  const candidates: FunnelCandidate[] = []
  let ambiguousGenericHit: FunnelCandidate | null = null
  let negativeHit: FunnelCandidate | null = null

  for (const e of entries) {
    const hit = e.terms.find((t) => hasKey(padded, t.key))
    // §15.6: sem hit direto/alias, pessoa ou organização do perfil vale como
    // âncora INDIRETA — a relação final quem confirma é o LLM pleno.
    const indirectHit = hit ? undefined : e.indirectTerms.find((t) => hasKey(padded, t.key))
    if (!hit && !indirectHit) {
      // §7: alias PENDENTE nunca aprova — hit isolado vai para quarentena
      const pHit = e.pendingTerms.find((t) => hasKey(padded, t.key))
      if (pHit && !ambiguousGenericHit) {
        ambiguousGenericHit = {
          entityId: e.id,
          name: e.name,
          matchType: "context_gated",
          matchedTerm: `${pHit.term} [alias pendente]`,
        }
      }
      continue
    }

    // §10.4: termo negativo/homônimo confirmado no texto → QUARENTENA
    // (vale também para âncora indireta — nunca aprovação com homônimo ativo)
    const neg = e.negatives.find((n) => padded.includes(` ${n} `))
    if (neg) {
      if (!negativeHit) {
        negativeHit = {
          entityId: e.id,
          name: e.name,
          matchType: hit ? (hit.type === "alias" ? "alias" : "direct") : "indirect",
          matchedTerm: (hit ?? indirectHit)!.term,
          negatedBy: neg,
        }
      }
      continue
    }

    if (!hit && indirectHit) {
      // §15 (Motor cirúrgico): menção indireta exige DUAS entidades compatíveis
      // ou UMA entidade exclusiva e inequívoca. Termo multi-palavra
      // ("Lu Toledo", "Bugio Casa de Cultura") conta como inequívoco; termo de
      // UMA palavra ("Karsten") só aprova com uma segunda entidade do perfil
      // no texto (outra âncora indireta ou contexto). Sem corroboração →
      // quarentena com evidência, nunca match nem descarte cego.
      const unequivocal = indirectHit.key.includes(" ")
      const corroborated =
        unequivocal ||
        e.indirectTerms.some((t) => t.key !== indirectHit.key && hasKey(padded, t.key)) ||
        e.contexts.some((c) => padded.includes(` ${c} `))
      if (corroborated) {
        candidates.push({
          entityId: e.id,
          name: e.name,
          matchType: "indirect",
          matchedTerm: indirectHit.term,
        })
      } else if (!ambiguousGenericHit) {
        ambiguousGenericHit = {
          entityId: e.id,
          name: e.name,
          matchType: "indirect",
          matchedTerm: indirectHit.term,
        }
      }
      continue
    }
    if (!hit) continue

    if (!e.generic) {
      candidates.push({ entityId: e.id, name: e.name, matchType: hit.type, matchedTerm: hit.term })
      continue
    }
    // Genérico: exige contexto do PERFIL no texto (nunca match isolado)
    const ctx = e.contexts.some((c) => padded.includes(` ${c} `))
    if (ctx) {
      candidates.push({
        entityId: e.id,
        name: e.name,
        matchType: "context_gated",
        matchedTerm: hit.term,
      })
    } else if (!ambiguousGenericHit) {
      ambiguousGenericHit = {
        entityId: e.id,
        name: e.name,
        matchType: "context_gated",
        matchedTerm: hit.term,
      }
    }
  }

  // §20 — sinal territorial determinístico (0 tokens, regex + matriz estática).
  // sourceRegion resolvido por domínio via CATALOG (fontes com domain
  // declarado); domínio desconhecido = fonte externa — conservador, a sede
  // nunca amplia o território (§3). sourceCity: o catálogo não tem — ver header.
  let territorial: FunnelDecision["territorial"] = null
  let territorialPoints = 0
  if (process.env.FUNNEL_TERRITORIAL_DISABLED !== "true") {
    const v = validarTerritorio({
      title: a.title,
      description: a.snippet,
      sourceRegion: resolveSourceRegion(a.domain),
    })
    territorial = {
      decisao: v.decisao,
      motivo: v.motivo,
      factLocation: v.fact_location,
      region: v.operational_region,
    }
    territorialPoints = v.decisao === "aceito" ? 12 : v.decisao === "descartado" ? -12 : 0
  }

  const best = candidates[0] ?? null
  const bestPoints = candidates.reduce(
    (m, c) => Math.max(m, MATCH_POINTS[c.matchType]),
    0,
  )
  const priority = entries.find((e) => e.id === best?.entityId)?.priority ?? 0
  const score = Math.max(
    0,
    Math.min(
      100,
      bestPoints +
        Math.min(priority * 3, 21) +
        recencyPoints(a.publishedAt) +
        (a.snippet ? 10 : 0) +
        territorialPoints,
    ),
  )

  const rate = Number(process.env.VALUATION_BRL_PER_POINT || "")
  const brl = Number.isFinite(rate) && rate > 0 ? Math.round(score * rate * 100) / 100 : null
  const valuation = {
    score,
    brl,
    basis:
      brl === null
        ? "score editorial determinístico 0-100 (match+prioridade+recência+conteúdo+território); BRL não calculado — configure VALUATION_BRL_PER_POINT"
        : `score×${rate} BRL/ponto (VALUATION_BRL_PER_POINT)`,
  }

  if (candidates.length > 0) {
    // Enforcement territorial (§20) OPT-IN: match de carteira sem vínculo com
    // SC vai a QUARENTENA com evidência — nunca descarte cego (§10.4).
    if (
      process.env.FUNNEL_TERRITORIAL_ENFORCE === "true" &&
      territorial?.decisao === "descartado"
    ) {
      return {
        articleId: a.id,
        selectedClientCandidates: candidates,
        deterministicScore: score,
        classification: "territorial_review",
        needsDeepAnalysis: false,
        needsHumanReview: true,
        territorial,
        valuation: { ...valuation, score: 0, brl: null },
      }
    }
    return {
      articleId: a.id,
      selectedClientCandidates: candidates,
      deterministicScore: score,
      classification: "portfolio_match",
      needsDeepAnalysis: true,
      needsHumanReview: false,
      territorial,
      valuation,
    }
  }
  if (negativeHit) {
    return {
      articleId: a.id,
      selectedClientCandidates: [negativeHit],
      deterministicScore: 0,
      classification: "negative_anchor",
      needsDeepAnalysis: false,
      needsHumanReview: true, // quarentena com evidência — nunca descarte cego
      territorial,
      valuation: { ...valuation, score: 0, brl: null },
    }
  }
  if (ambiguousGenericHit) {
    return {
      articleId: a.id,
      selectedClientCandidates: [ambiguousGenericHit],
      deterministicScore: Math.min(100, 10 + recencyPoints(a.publishedAt)),
      classification: "ambiguous_generic",
      needsDeepAnalysis: false,
      needsHumanReview: true,
      territorial,
      valuation: { ...valuation, score: 0, brl: null },
    }
  }
  return {
    articleId: a.id,
    selectedClientCandidates: [],
    deterministicScore: 0,
    classification: "no_match",
    needsDeepAnalysis: false,
    needsHumanReview: false,
    territorial,
    valuation: { score: 0, brl: null, basis: "sem match de carteira" },
  }
}

/** Tamanho de lote dos INSERTs/DELETEs — bem abaixo do limite de parâmetros do PG. */
const WRITE_CHUNK = 200

/**
 * Roteia artigos pendentes: deep (LLM) vs light (heurística) + quarentena.
 * Persiste matches (aditivo/idempotente) e loga métricas em agent_execution_logs.
 * Escrita em LOTE — o loop de 1 insert/linha era o mesmo N+1 que o PR #25
 * removeu da materialização (pool max=4 + teto de 60s do Hobby).
 */
export async function routePendingByFunnel(articlesIn: FunnelArticle[]): Promise<{
  deepIds: Set<number>
  decisions: FunnelDecision[]
  stats: FunnelStats
}> {
  const { orgId, entries, cacheStatus } = await loadPortfolioIndex()
  const decisions = articlesIn.map((a) => decideArticle(a, entries))

  const deepIds = new Set<number>(
    decisions.filter((d) => d.needsDeepAnalysis).map((d) => d.articleId),
  )
  const byId = new Map(articlesIn.map((a) => [a.id, a]))

  // Persistência aditiva dos matches + quarentena (nunca descartar ambíguo)
  const matchRows: (typeof tacoArticleMatches.$inferInsert)[] = []
  const quarantineRows: (typeof classificationQuarantine.$inferInsert)[] = []
  for (const d of decisions) {
    const art = byId.get(d.articleId)
    if (!art) continue
    if (d.classification === "portfolio_match") {
      for (const c of d.selectedClientCandidates) {
        matchRows.push({
          organizationId: orgId,
          articleId: d.articleId,
          entityId: c.entityId,
          matchType: c.matchType,
          matchedTerm: c.matchedTerm,
          deterministicScore: d.deterministicScore,
          valuationScore: d.valuation.score,
        })
      }
    } else if (
      d.classification === "ambiguous_generic" ||
      d.classification === "negative_anchor" ||
      d.classification === "territorial_review"
    ) {
      const c = d.selectedClientCandidates[0]
      const reason =
        d.classification === "negative_anchor"
          ? `Termo negativo/homônimo confirmado "${c?.negatedBy ?? "?"}" junto de "${c?.matchedTerm ?? "?"}" — quarentena com evidência (§10.4, nunca descarte cego)`
          : d.classification === "territorial_review"
            ? `Match de carteira ("${c?.matchedTerm ?? "?"}") sem vínculo territorial com SC — ${d.territorial?.motivo ?? "nenhum sinal de Santa Catarina no texto"} (§20, enforcement ativo; quarentena preserva a evidência)`
            : c?.matchType === "indirect"
            ? `Menção indireta com UMA entidade não exclusiva ("${c?.matchedTerm ?? "?"}") — §15 exige duas entidades compatíveis ou uma inequívoca; quarentena preserva a evidência`
            : `Nome genérico "${c?.matchedTerm ?? "?"}" sem contexto do perfil no texto — revisão necessária (nunca descartar por score isolado)`
      quarantineRows.push({
        organizationId: orgId,
        articleId: d.articleId,
        url: art.url,
        title: art.title,
        payload: { domain: art.domain, snippet: art.snippet },
        candidateEntityIds: c ? [c.entityId] : [],
        reasons: [reason],
        confidence:
          d.classification === "negative_anchor"
            ? 0.1
            : d.classification === "territorial_review"
              ? 0.3
              : 0.2,
        status: "pending",
        attempts: 1,
        lastAttemptAt: new Date(),
      })
    }
  }
  for (let i = 0; i < matchRows.length; i += WRITE_CHUNK) {
    await db
      .insert(tacoArticleMatches)
      .values(matchRows.slice(i, i + WRITE_CHUNK))
      .onConflictDoNothing()
  }
  for (let i = 0; i < quarantineRows.length; i += WRITE_CHUNK) {
    await db
      .insert(classificationQuarantine)
      .values(quarantineRows.slice(i, i + WRITE_CHUNK))
      .onConflictDoNothing()
  }
  const quarantined = quarantineRows.length

  const tokensEstimatedFull = articlesIn.reduce((s, a) => s + estimateTokens(a), 0)
  const tokensRouted = articlesIn
    .filter((a) => deepIds.has(a.id))
    .reduce((s, a) => s + estimateTokens(a), 0)
  const stats: FunnelStats = {
    total: articlesIn.length,
    deep: deepIds.size,
    light: articlesIn.length - deepIds.size,
    quarantined,
    cacheStatus,
    tokensEstimatedFull,
    tokensRouted,
    tokensSavedPct:
      tokensEstimatedFull > 0
        ? Math.round(((tokensEstimatedFull - tokensRouted) / tokensEstimatedFull) * 1000) / 10
        : 0,
  }

  // Observabilidade (sem segredos)
  try {
    await db.insert(agentExecutionLogs).values({
      organizationId: orgId,
      agentName: "funnel",
      taskType: "route_analysis",
      inputSummary: `pendentes=${stats.total}`,
      testResults: [JSON.stringify(stats)],
      confidenceScore: 0.9,
      completedAt: new Date(),
    })
  } catch {
    /* log é best-effort */
  }

  return { deepIds, decisions, stats }
}

/**
 * §18 — Revalidação de matches quando a REGRA mudou (âncoras negativas,
 * aliases pendentes). Re-decide cada match com o índice atual; o que não
 * passa mais é REMOVIDO da clipagem e vai para QUARENTENA com evidência
 * (derivado de classificação — nunca toca articles/clientes). 0 tokens.
 * Escrita em LOTE (mesma correção de N+1 do routePendingByFunnel).
 */
export async function revalidateMatches(input: {
  organization?: string | null
  days?: number
}): Promise<
  | { ok: true; checked: number; kept: number; removed: number; quarantined: number }
  | { ok: false; error: string }
> {
  const { orgId, entries } = await loadPortfolioIndex(input.organization, true)
  const since = new Date(Date.now() - Math.max(1, Math.min(input.days ?? 60, 365)) * 864e5)

  const { articles } = await import("@/lib/db/schema")
  const { and: andOp, eq: eqOp, gte: gteOp } = await import("drizzle-orm")

  const matches = await db
    .select({
      id: tacoArticleMatches.id,
      articleId: tacoArticleMatches.articleId,
      entityId: tacoArticleMatches.entityId,
      matchedTerm: tacoArticleMatches.matchedTerm,
      title: articles.title,
      snippet: articles.snippet,
      domain: articles.domain,
      url: articles.url,
      publishedAt: articles.publishedAt,
    })
    .from(tacoArticleMatches)
    .innerJoin(articles, eqOp(articles.id, tacoArticleMatches.articleId))
    .where(
      andOp(
        eqOp(tacoArticleMatches.organizationId, orgId),
        gteOp(tacoArticleMatches.createdAt, since),
      ),
    )

  let kept = 0
  const removeIds: string[] = []
  const quarantineRows: (typeof classificationQuarantine.$inferInsert)[] = []
  for (const m of matches) {
    const d = decideArticle(
      {
        id: m.articleId,
        title: m.title,
        snippet: m.snippet,
        domain: m.domain,
        url: m.url,
        publishedAt: m.publishedAt,
      },
      entries,
    )
    const stillValid =
      d.classification === "portfolio_match" &&
      d.selectedClientCandidates.some((c) => c.entityId === m.entityId)
    if (stillValid) {
      kept++
      continue
    }
    removeIds.push(m.id)
    const neg = d.selectedClientCandidates[0]?.negatedBy
    quarantineRows.push({
      organizationId: orgId,
      articleId: m.articleId,
      url: m.url,
      title: m.title,
      payload: { domain: m.domain, snippet: m.snippet, revalidation: true, previousTerm: m.matchedTerm },
      candidateEntityIds: [m.entityId],
      reasons: [
        `Revalidação §18 (regra mudou): match anterior "${m.matchedTerm}" não passa no funil atual (${d.classification}${neg ? " ⛔" + neg : ""}) — revisão humana preserva a evidência`,
      ],
      confidence: 0.15,
      status: "pending",
      attempts: 1,
      lastAttemptAt: new Date(),
    })
  }
  for (let i = 0; i < removeIds.length; i += WRITE_CHUNK) {
    await db
      .delete(tacoArticleMatches)
      .where(inArray(tacoArticleMatches.id, removeIds.slice(i, i + WRITE_CHUNK)))
  }
  for (let i = 0; i < quarantineRows.length; i += WRITE_CHUNK) {
    await db
      .insert(classificationQuarantine)
      .values(quarantineRows.slice(i, i + WRITE_CHUNK))
      .onConflictDoNothing()
  }
  return {
    ok: true,
    checked: matches.length,
    kept,
    removed: removeIds.length,
    quarantined: quarantineRows.length,
  }
}
