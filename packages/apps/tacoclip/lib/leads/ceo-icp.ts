/**
 * Agente CEO — Ideal Customer Profile
 * Visão de mercado: 16/07/2026
 * Maior agência de publicidade + assessoria de imprensa (LATAM)
 */

export const IDEAL_CUSTOMER_PROFILE = {
  /** Faturamento alvo (BRL / ano) */
  revenueMin: 2_000_000,
  revenueMax: 25_000_000,

  /** Time de marketing típico de alta conversão */
  teamSize: { min: 3, max: 12 },

  targetRoles: [
    "founder",
    "co-founder",
    "ceo",
    "cmo",
    "diretor de marketing",
    "diretora de marketing",
    "head of growth",
    "head of marketing",
    "head de marketing",
    "vp marketing",
    "vp de marketing",
    "chief marketing",
    "sócio",
    "socio",
  ],

  targetIndustries: [
    "tecnologia",
    "technology",
    "saas",
    "software",
    "educação",
    "educacao",
    "education",
    "edtech",
    "saúde",
    "saude",
    "health",
    "healthtech",
    "fintech",
    "financeiro",
    "financial",
    "e-commerce",
    "ecommerce",
    "varejo",
    "serviços",
    "servicos",
    "services",
  ],

  /** Pré-filtro (verificador) — evita gastar API */
  preFilterScore: 70,

  /** Só enriquece se passar daqui */
  enrichThreshold: 75,

  /** Score final mínimo (verificador + semântico) */
  minMatchScore: 85,

  pains2026: [
    "dificuldade em gerar demanda consistente",
    "pressão por performance de marketing",
    "necessidade de assessoria de imprensa de qualidade (não só clipping)",
    "busca por agência com estratégia + execução integrada",
  ],

  highConversionSignals: [
    "já investe em marketing digital",
    "crescimento nos últimos 12 meses",
    "time de marketing entre 3 e 12 pessoas",
  ],

  description:
    "Empresas em crescimento (R$ 2M–25M), setores tech/educação/saúde/fintech/e-commerce, " +
    "decisores de marketing, com dor de demanda + imprensa estratégica e time enxuto.",

  /** Texto canônico para embedding / similaridade (namespace tacoclip) */
  icpEmbeddingText: `
    Cliente ideal TACOCLIP / TACO Assessoria 2026:
    Empresa de médio porte faturamento entre 2 e 25 milhões de reais por ano.
    Setores: tecnologia SaaS educação saúde fintech e-commerce serviços profissionais.
    Decisor: founder CEO CMO diretor de marketing head of growth head of marketing.
    Time de marketing entre 3 e 12 pessoas.
    Precisa de marketing de performance e assessoria de imprensa integrada.
    Quer agência que entregue estratégia e execução, não só clipping.
    Cresceu nos últimos 12 meses e já investe em marketing digital.
  `.replace(/\s+/g, " ").trim(),
} as const

export type IdealCustomerProfile = typeof IDEAL_CUSTOMER_PROFILE
