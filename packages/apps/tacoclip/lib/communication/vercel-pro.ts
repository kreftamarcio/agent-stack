export type VercelProCapability = {
  id: string
  label: string
  status: "active" | "recommended" | "scale"
  purpose: string
  env?: string[]
  nextStep: string
}

export const VERCEL_PRO_CAPABILITIES: VercelProCapability[] = [
  {
    id: "ai-gateway",
    label: "Vercel AI Gateway",
    status: "active",
    purpose: "Unificar chamadas de IA, fallback de modelos e controle de consumo para análises de clipping.",
    env: ["AI_GATEWAY_API_KEY"],
    nextStep: "Usar como camada padrão para análises executivas e relatórios, mantendo Groq como provider rápido.",
  },
  {
    id: "cron",
    label: "Vercel Cron Jobs",
    status: "active",
    purpose: "Agendar ingestão, análise, materialização de monitores e snapshots sem servidor dedicado.",
    env: ["CRON_SECRET"],
    nextStep: "Criar cron dedicado para cruzar monitores e gerar clipping_items automaticamente.",
  },
  {
    id: "web-analytics",
    label: "Vercel Web Analytics",
    status: "active",
    purpose: "Medir uso real da demo, buscas, páginas de comunicação e jornada de investidores.",
    nextStep: "Já habilitado no projeto e instrumentado no layout com @vercel/analytics.",
  },
  {
    id: "speed-insights",
    label: "Vercel Speed Insights",
    status: "recommended",
    purpose: "Provar performance percebida do SaaS e monitorar Core Web Vitals da demo.",
    nextStep: "Projeto habilitado; adicionar @vercel/speed-insights ao código quando for possível atualizar dependências/lockfile.",
  },
  {
    id: "observability",
    label: "Vercel Logs/Observability",
    status: "active",
    purpose: "Depurar auth, ingestão, rotas protegidas e erros de APIs sem infraestrutura externa.",
    nextStep: "Usar logs e métricas em toda validação pós-deploy.",
  },
  {
    id: "blob",
    label: "Vercel Blob",
    status: "scale",
    purpose: "Armazenar relatórios PDF, anexos de releases e exports de clipping. First-party Vercel.",
    nextStep: "Ativar quando a geração de arquivos for implementada.",
  },
  {
    id: "edge-config",
    label: "Edge Config",
    status: "scale",
    purpose: "Flags e limites operacionais mutáveis em runtime para demo, coleta e módulos premium.",
    nextStep: "Adicionar quando houver necessidade de feature flags sem redeploy.",
  },
]
