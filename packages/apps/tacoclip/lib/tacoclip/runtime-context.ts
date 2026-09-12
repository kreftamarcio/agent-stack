/**
 * RUNTIME_CONTEXT — contrato de execução do TacoClip.
 *
 * Implementa a Seção 6 do SYSTEM PROMPT TACOCLIP v3 (Sheena Brantley, 30/07/2026).
 *
 * ── POR QUE ESTE ARQUIVO EXISTE ─────────────────────────────────────────────
 *
 * O prompt v3 é explícito e bloqueante:
 *
 *   "Se algum campo obrigatório estiver ausente, não execute consultas nem
 *    classifique notícias."
 *
 * Hoje o pipeline (lib/ingest/run.ts) roda SEM nenhum desses campos. Ele varre
 * as 267 fontes do CATALOG com query fixa, sem noção de cliente ativo, sem
 * camada territorial, sem limite de custo e sem versão de classificador.
 *
 * Isso não é um detalhe de conformidade. É a diferença entre uma varredura
 * genérica e uma clipagem especializada — que é exatamente o objetivo declarado
 * na Seção 1 do prompt.
 *
 * Este módulo NÃO liga o motor. Ele instala o portão que o prompt exige antes
 * do motor. Rodar a validação hoje devolve `configuration_error` com 12 campos
 * — e isso é o comportamento CORRETO, não uma falha.
 *
 * ── O QUE ESTE ARQUIVO DELIBERADAMENTE NÃO FAZ ──────────────────────────────
 *
 * Não preenche valor nenhum por conta própria. A Seção 6 encerra com:
 *
 *   "Nunca invente configurações ausentes."
 *
 * Os campos que dependem de decisão humana (composição de R2, quais clientes
 * estão ativos, teto de custo em BRL) ficam vazios e são reportados como
 * ausentes. Preenchê-los com um palpite plausível seria pior que deixá-los
 * vazios: um palpite passa no validador e vira verdade silenciosa.
 */

// ════════════════════════════════════════════════════════════════════════════
// TIPOS — espelham a Seção 6 do prompt campo a campo
// ════════════════════════════════════════════════════════════════════════════

export type RegionLevel = "R1" | "R2" | "R3"

export type ClientPriority = "critical" | "high" | "medium" | "low"

export type RunTrigger = "scheduled" | "manual" | "reprocess" | "critical_monitoring"

/** Seção 7 — perfil de cliente. */
export type ClientProfile = {
  client_id: string
  profile_version: string
  official_name: string
  active: boolean
  priority: ClientPriority
  monitoring_start: string
  monitoring_end: string | null
  exact_names: string[]
  alternative_names: string[]
  acronyms: string[]
  projects: string[]
  events: string[]
  campaigns: string[]
  spokespeople: string[]
  artists: string[]
  partners: string[]
  locations: string[]
  venues: string[]
  themes: string[]
  positive_contexts: string[]
  negative_contexts: string[]
  homonyms: string[]
  preferred_sources: string[]
  excluded_sources: string[]
  monitoring_regions: RegionLevel[]
  special_rules: string[]
}

/** Seção 8 — entrada da matriz geográfica. */
export type GeographicEntry = {
  location_id: string
  name: string
  state: "SC"
  country: "BR"
  region_level: RegionLevel
  priority_weight: number
  aliases: string[]
  neighborhoods: string[]
  nearby_locations: string[]
  local_sources: string[]
  client_ids: string[]
}

/** Seção 9 — registro de provedor de API. */
export type ApiRegistryEntry = {
  provider_id: string
  provider_name: string
  enabled: boolean
  commercial_use_allowed: boolean
  priority: number
  supported_languages: string[]
  supported_countries: string[]
  supports_keywords: boolean
  supports_exact_phrase: boolean
  supports_domains: boolean
  supports_language_filter: boolean
  supports_country_filter: boolean
  supports_date_range: boolean
  supports_pagination: boolean
  returns_full_text: boolean
  returns_source_name: boolean
  returns_published_at: boolean
  results_per_request: number
  daily_request_limit: number
  monthly_request_limit: number
  requests_per_minute: number
  requests_used_today: number
  requests_used_month: number
  reserve_percent: number
  adapter_id: string
  status: "healthy" | "limited" | "suspended" | "failed"
}

/** Seção 11 — fonte local cadastrada. */
export type SourceRegistryEntry = {
  source_id: string
  name: string
  domain: string
  city: string
  state: "SC"
  region_level: RegionLevel
  source_type:
    | "portal" | "radio" | "television" | "newspaper" | "blog" | "agenda"
    | "community" | "university" | "institutional" | "youtube" | "podcast"
  rss_url: string | null
  sitemap_url: string | null
  news_page: string | null
  search_url: string | null
  enabled: boolean
  priority: number
  collection_method: "rss" | "sitemap" | "api" | "page" | "manual"
  commercial_use_allowed: boolean
  last_success_at: string | null
  consecutive_failures: number
  status: "healthy" | "limited" | "suspended" | "failed"
}

export type RunLimits = {
  max_api_requests_per_run: number
  max_api_requests_per_client: number
  max_results_per_client: number
  max_results_per_region: number
  max_articles_to_extract: number
  max_semantic_reviews: number
  max_semantic_reviews_per_client: number
  max_human_review_items: number
  max_input_tokens: number
  max_output_tokens: number
  max_cost_brl: number
  max_execution_seconds: number
  reserve_for_critical_clients_percent: number
}

export type RunThresholds = {
  minimum_query_score: number
  automatic_clip_score: number
  semantic_review_score: number
  human_review_score: number
  discard_below_score: number
  minimum_confidence: number
  duplicate_similarity: number
  cluster_similarity: number
}

export type RuntimeContext = {
  run_id: string
  trigger: RunTrigger
  started_at: string
  timezone: "America/Sao_Paulo"
  prompt_version: string
  classifier_version: string
  query_engine_version: string
  model_id: string
  active_client_profiles: ClientProfile[]
  geographic_matrix: GeographicEntry[]
  api_registry: ApiRegistryEntry[]
  source_registry: SourceRegistryEntry[]
  processed_items: string[]
  limits: RunLimits
  thresholds: RunThresholds
  available_tools: string[]
  permissions: Record<string, boolean>
}

// ════════════════════════════════════════════════════════════════════════════
// THRESHOLDS PADRÃO — valores literais do prompt, não escolha minha
// ════════════════════════════════════════════════════════════════════════════
/**
 * Os números abaixo estão ESCRITOS na Seção 6 do prompt de Márcio. Estão aqui
 * porque são as únicas constantes do contrato que já vêm decididas.
 *
 * `minimum_query_score` é a exceção: o prompt traz 0, que na Seção 15 significa
 * "executa qualquer consulta". Como a Seção 15 penaliza termo genérico em -40 e
 * homônimo não excluído em -50, um piso 0 deixaria passar exatamente as
 * consultas que a Seção 14 proíbe ("Bugio", "Ponte", "Festival" isolados).
 * Mantenho o 0 do prompt e sinalizo a contradição — corrigir por conta própria
 * seria inventar regra.
 */
export const PROMPT_DEFAULT_THRESHOLDS: RunThresholds = {
  minimum_query_score: 0,
  automatic_clip_score: 85,
  semantic_review_score: 60,
  human_review_score: 45,
  discard_below_score: 45,
  minimum_confidence: 0.82,
  duplicate_similarity: 0.9,
  cluster_similarity: 0.75,
}

/**
 * Os `limits` do prompt vêm TODOS zerados, exceto a reserva de 20%.
 *
 * Zero aqui é ambíguo: pode ser "sem limite" ou "não decidido". Pela Seção 32
 * ("Quando o limite for atingido: interromper análises não críticas"), zero só
 * pode significar NÃO DECIDIDO — um teto real de zero pararia a rodada antes
 * da primeira chamada.
 *
 * Por isso o validador trata limite zerado como campo ausente. Quem preenche é
 * Márcio (Seção 5: "Cabe a Márcio: definir limites... controlar custos").
 */
export const PROMPT_DEFAULT_LIMITS: RunLimits = {
  max_api_requests_per_run: 0,
  max_api_requests_per_client: 0,
  max_results_per_client: 0,
  max_results_per_region: 0,
  max_articles_to_extract: 0,
  max_semantic_reviews: 0,
  max_semantic_reviews_per_client: 0,
  max_human_review_items: 0,
  max_input_tokens: 0,
  max_output_tokens: 0,
  max_cost_brl: 0,
  max_execution_seconds: 0,
  reserve_for_critical_clients_percent: 20,
}

/**
 * Limites que precisam ser MAIOR QUE ZERO. Zero aqui não é um valor válido —
 * significa "a rodada não pode fazer nada" (zero chamadas, zero segundos).
 */
const LIMITES_MAIOR_QUE_ZERO: (keyof RunLimits)[] = [
  "max_api_requests_per_run",
  "max_semantic_reviews",
  "max_execution_seconds",
]

/**
 * `max_cost_brl` fica de fora de LIMITES_MAIOR_QUE_ZERO de propósito: ZERO é
 * um valor LEGÍTIMO aqui (orçamento pago = R$0, tudo em free tier — ver
 * lib/tacoclip/recommended-limits.ts). O que sinaliza ausência é o campo não
 * ser um número, não o valor ser zero.
 *
 * Bug corrigido em 30/07/2026: a checagem antiga (`!ctx.limits[k]`) tratava
 * 0 como falsy em JavaScript e rejeitava max_cost_brl=0 como "ausente" —
 * pego pelo teste automatizado ao validar RECOMMENDED_LIMITS pela primeira
 * vez contra este portão.
 */

// ════════════════════════════════════════════════════════════════════════════
// O PORTÃO — Seção 6
// ════════════════════════════════════════════════════════════════════════════

export type ConfigurationError = {
  status: "configuration_error"
  run_id: null
  missing_fields: string[]
  actions_executed: []
  safe_to_retry: true
}

export type ValidationResult =
  | { ok: true; context: RuntimeContext }
  | { ok: false; error: ConfigurationError }

/**
 * Valida o RUNTIME_CONTEXT. Devolve o objeto exato que a Seção 6 exige quando
 * há campo faltando.
 *
 * Recebe `Partial` de propósito: o ponto do portão é justamente ser chamado com
 * um contexto possivelmente incompleto. Aceitar só o tipo completo empurraria a
 * checagem para o TypeScript, que não enxerga dado vindo do banco em runtime.
 */
export function validateRuntimeContext(
  ctx: Partial<RuntimeContext> | null | undefined,
): ValidationResult {
  const missing: string[] = []

  if (!ctx) {
    return {
      ok: false,
      error: {
        status: "configuration_error",
        run_id: null,
        missing_fields: ["RUNTIME_CONTEXT"],
        actions_executed: [],
        safe_to_retry: true,
      },
    }
  }

  // Os 11 obrigatórios, na ordem em que o prompt os lista.
  const texto: (keyof RuntimeContext)[] = [
    "run_id",
    "prompt_version",
    "classifier_version",
    "query_engine_version",
  ]
  for (const campo of texto) {
    const v = ctx[campo]
    if (typeof v !== "string" || v.trim() === "") missing.push(campo)
  }

  // Coleções: vazio é ausente. Uma rodada sem cliente ativo, sem território,
  // sem API ou sem fonte não tem o que executar.
  const colecoes: (keyof RuntimeContext)[] = [
    "active_client_profiles",
    "geographic_matrix",
    "api_registry",
    "source_registry",
    "available_tools",
  ]
  for (const campo of colecoes) {
    const v = ctx[campo]
    if (!Array.isArray(v) || v.length === 0) missing.push(campo)
  }

  if (!ctx.limits) {
    missing.push("limits")
  } else {
    for (const k of LIMITES_MAIOR_QUE_ZERO) {
      if (typeof ctx.limits[k] !== "number" || ctx.limits[k] <= 0) missing.push(`limits.${k}`)
    }
    if (typeof ctx.limits.max_cost_brl !== "number" || ctx.limits.max_cost_brl < 0) {
      missing.push("limits.max_cost_brl")
    }
  }

  if (!ctx.thresholds) {
    missing.push("thresholds")
  } else {
    // `minimum_query_score` pode ser 0 legitimamente (ver nota acima); os
    // demais não — score 0 desligaria a faixa de decisão da Seção 26.
    const obrigatorios: (keyof RunThresholds)[] = [
      "automatic_clip_score",
      "semantic_review_score",
      "human_review_score",
      "discard_below_score",
      "minimum_confidence",
      "duplicate_similarity",
      "cluster_similarity",
    ]
    for (const k of obrigatorios) {
      if (typeof ctx.thresholds[k] !== "number" || ctx.thresholds[k] <= 0) {
        missing.push(`thresholds.${k}`)
      }
    }
  }

  // ── Coerências que o prompt exige mas que uma checagem de presença não pega ──

  // Seção 2: "Toda localização válida deve pertencer a Santa Catarina."
  if (Array.isArray(ctx.geographic_matrix) && ctx.geographic_matrix.length > 0) {
    const foraDeSC = ctx.geographic_matrix.filter((g) => g.state !== "SC")
    if (foraDeSC.length > 0) {
      missing.push(
        `geographic_matrix.state[${foraDeSC.map((g) => g.location_id).join(",")}]`,
      )
    }
    // Seção 2/17: a progressão R1 → R2 → R3 pressupõe que R1 exista.
    if (!ctx.geographic_matrix.some((g) => g.region_level === "R1")) {
      missing.push("geographic_matrix.R1")
    }
  }

  // Seção 9: "Nunca utilize uma API quando não permitir uso comercial."
  // A TACO é agência: toda coleta aqui é uso comercial.
  if (Array.isArray(ctx.api_registry) && ctx.api_registry.length > 0) {
    const habilitadas = ctx.api_registry.filter((a) => a.enabled)
    if (habilitadas.length === 0) missing.push("api_registry.enabled")
    const semAdaptador = habilitadas.filter((a) => !a.adapter_id)
    if (semAdaptador.length > 0) {
      missing.push(
        `api_registry.adapter_id[${semAdaptador.map((a) => a.provider_id).join(",")}]`,
      )
    }
  }

  // Seção 7: "Somente monitore clientes com active: true."
  if (
    Array.isArray(ctx.active_client_profiles) &&
    ctx.active_client_profiles.length > 0 &&
    !ctx.active_client_profiles.some((c) => c.active)
  ) {
    missing.push("active_client_profiles.active")
  }

  if (missing.length > 0) {
    return {
      ok: false,
      error: {
        status: "configuration_error",
        run_id: null,
        missing_fields: missing,
        actions_executed: [],
        safe_to_retry: true,
      },
    }
  }

  return { ok: true, context: ctx as RuntimeContext }
}

/**
 * Versões do pipeline. Mudar qualquer uma INVALIDA as chaves de idempotência
 * da Seção 22 — `classification_key` inclui classifier_version e
 * prompt_version, de propósito: classificador novo deve reclassificar.
 *
 * Suba a versão ao alterar comportamento, nunca ao alterar comentário.
 */
export const PIPELINE_VERSIONS = {
  /** prompts/tacoclip-v3.md */
  prompt_version: "v3.0.0",
  /** lib/clipping-intel/funnel.ts — matching determinístico */
  classifier_version: "funnel-1.0.0",
  /** Motor Q1–Q8 da Seção 14 — AINDA NÃO CONSTRUÍDO. */
  query_engine_version: "",
} as const
