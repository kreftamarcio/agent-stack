export type ApiCriticality = "critical" | "important" | "scale" | "optional"
export type ApiArea = "clipping" | "intelligence" | "conversion" | "automation" | "storage"

export type ApiHealthItem = {
  id: string
  label: string
  area: ApiArea
  criticality: ApiCriticality
  configured: boolean
  requiredEnv: string[]
  presentEnv: string[]
  missingEnv: string[]
  purpose: string
  nextStep: string
}

const DEFINITIONS: Array<{
  id: string
  label: string
  area: ApiArea
  criticality: ApiCriticality
  requiredEnv: string[]
  purpose: string
  nextStep: string
}> = [
  {
    id: "database",
    label: "Neon/Postgres",
    area: "storage",
    criticality: "critical",
    requiredEnv: ["DATABASE_URL"],
    purpose: "Fonte de verdade para usuários, clipping, CRM, campanhas e relatórios.",
    nextStep: "Manter conexão saudável e migrations aplicadas antes de ativar novas tabelas.",
  },
  {
    id: "groq",
    label: "Groq / análise IA",
    area: "intelligence",
    criticality: "critical",
    requiredEnv: ["GROQ_API_KEY"],
    purpose: "Resumo, sentimento, categorias, entidades e qualidade editorial em escala.",
    nextStep: "Configurar chave principal e chave reserva para rotação em picos de análise.",
  },
  {
    id: "ai-gateway",
    label: "Vercel AI Gateway",
    area: "intelligence",
    criticality: "important",
    requiredEnv: ["AI_GATEWAY_API_KEY"],
    purpose: "Fallback/observabilidade para modelos de IA sem acoplar a um único provider.",
    nextStep: "Usar como camada de fallback para análises críticas e relatórios executivos.",
  },
  {
    id: "google-news13",
    label: "RapidAPI Google News 13",
    area: "clipping",
    criticality: "critical",
    requiredEnv: ["RAPIDAPI_KEY", "RAPIDAPI_GNEWS13_HOST"],
    purpose: "Complementa RSS/Google News com busca autenticada para clipping jornalístico.",
    nextStep: "Monitorar rate limit e priorizar queries de clientes/SC para eficiência.",
  },
  {
    id: "youtube",
    label: "YouTube Data API",
    area: "clipping",
    criticality: "important",
    requiredEnv: ["YOUTUBE_API_KEY"],
    purpose: "Captura menções em vídeo, TV publicada no YouTube e canais regionais.",
    nextStep: "Usar orçamento diário em fontes Tier 1 e termos de crise.",
  },
  {
    id: "rapid-social",
    label: "RapidAPI Social/Twitter/Instagram/TikTok/Threads",
    area: "clipping",
    criticality: "important",
    requiredEnv: ["RAPIDAPI_KEY_TWITTER", "RAPIDAPI_KEY_INSTAGRAM", "RAPIDAPI_KEY_TIKTOK", "RAPIDAPI_KEY_THREADS"],
    purpose: "Amplia cobertura para redes sociais e sinais de repercussão.",
    nextStep: "Separar budgets por rede e manter fallback para evitar travar ingestão.",
  },
  {
    id: "leads-enrichment",
    label: "RapidAPI enriquecimento/conversão",
    area: "conversion",
    criticality: "important",
    requiredEnv: ["RAPIDAPI_LBD_HOST", "RAPIDAPI_HOST", "RAPIDAPI_ENRICH_PATH"],
    purpose: "Ajuda conversões com prospecção, validação e enriquecimento de leads.",
    nextStep: "Conectar resultados qualificados ao CRM/pipeline sem misturar com clipping editorial.",
  },
  {
    id: "drive",
    label: "Google Drive OAuth",
    area: "storage",
    criticality: "important",
    requiredEnv: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_DRIVE_REDIRECT_URI", "DRIVE_ENABLED"],
    purpose: "Fonte da verdade para arquivos, releases, relatórios e entregáveis de cliente.",
    nextStep: "Manter allowlist/strict mode e usar Drive para PDFs de relatórios.",
  },
  {
    id: "vector",
    label: "Upstash Vector",
    area: "intelligence",
    criticality: "important",
    requiredEnv: ["UPSTASH_VECTOR_REST_URL", "UPSTASH_VECTOR_REST_TOKEN"],
    purpose: "Busca semântica e memória para inteligência, leads e documentos.",
    nextStep: "Indexar clippings e releases relevantes para busca consultiva.",
  },
  {
    id: "resend",
    label: "Resend / e-mail transacional",
    area: "conversion",
    criticality: "scale",
    requiredEnv: ["RESEND_API_KEY", "EMAIL_FROM"],
    purpose: "Envio de releases com telemetria, reputação e entregabilidade. Não bloqueia o MVP free-tier.",
    nextStep: "Manter como estrutura demonstrável; autenticar domínio quando houver campanha real ou piloto investidor.",
  },
  {
    id: "whatsapp",
    label: "WhatsApp Business Cloud API",
    area: "conversion",
    criticality: "scale",
    requiredEnv: ["WHATSAPP_TOKEN", "WHATSAPP_PHONE_NUMBER_ID"],
    purpose: "Alertas de crise, follow-up comercial e notificações opt-in. Recurso de escala, não obrigatório para 2 usuários.",
    nextStep: "Ativar somente com opt-in, templates aprovados e demanda real de operação.",
  },
  {
    id: "qstash",
    label: "QStash / automações",
    area: "automation",
    criticality: "scale",
    requiredEnv: ["QSTASH_TOKEN"],
    purpose: "Filas leves para ingestão, envio, retries e automações sem bloquear UI. Pode ficar manual/cron no free-tier inicial.",
    nextStep: "Ativar quando a ingestão ou campanhas exigirem retries e filas dedicadas.",
  },
]

export function getApiHealth(env: NodeJS.ProcessEnv = process.env): ApiHealthItem[] {
  return DEFINITIONS.map((item) => {
    const presentEnv = item.requiredEnv.filter((key) => Boolean(env[key]?.trim()))
    const missingEnv = item.requiredEnv.filter((key) => !env[key]?.trim())
    return {
      ...item,
      configured: missingEnv.length === 0,
      presentEnv,
      missingEnv,
    }
  })
}

export function getApiHealthSummary(items = getApiHealth()) {
  const critical = items.filter((item) => item.criticality === "critical")
  const configuredCritical = critical.filter((item) => item.configured).length
  return {
    total: items.length,
    configured: items.filter((item) => item.configured).length,
    critical: critical.length,
    configuredCritical,
    readyForClipping: items
      .filter((item) => item.area === "clipping" || item.area === "intelligence" || item.id === "database")
      .every((item) => item.criticality !== "critical" || item.configured),
    readyForConversions: items
      .filter((item) => item.area === "conversion")
      .every((item) => item.criticality !== "critical" || item.configured),
    scaleReady: items
      .filter((item) => item.criticality === "scale")
      .every((item) => item.configured),
  }
}
