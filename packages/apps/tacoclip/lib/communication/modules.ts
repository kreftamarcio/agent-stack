export type CommunicationModuleStatus = "active" | "foundation" | "next"

export type CommunicationModule = {
  id: string
  title: string
  status: CommunicationModuleStatus
  description: string
  nextStep: string
}

export const COMMUNICATION_MODULES: CommunicationModule[] = [
  {
    id: "dashboard",
    title: "Dashboard executivo",
    status: "active",
    description: "KPIs de clipping, AVE estimado, sentimento e alertas de crise.",
    nextStep: "Adicionar gráfico de menções por 7/30 dias e atividade recente.",
  },
  {
    id: "press-crm",
    title: "Jornalistas & públicos",
    status: "foundation",
    description: "Base global/privada de contatos, veículos, editorias, tags e listas.",
    nextStep: "Criar tela /jornalistas com busca, filtros e importação CSV.",
  },
  {
    id: "campaigns",
    title: "Campanhas de releases",
    status: "foundation",
    description: "Campanhas, dispatch logs, abertura, clique, bounce e rastreamento.",
    nextStep: "Conectar adapter Resend/SMTP com fila e opt-out.",
  },
  {
    id: "monitoring",
    title: "Clipping & monitores",
    status: "active",
    description: "Query booleana, qualidade editorial, sentimento e AVE por menção.",
    nextStep: "Criar job que cruza articles com monitores e grava clipping_items.",
  },
  {
    id: "reports",
    title: "Relatórios & BI",
    status: "foundation",
    description: "Relatórios por período, PDF/Drive, Share of Voice e exportações.",
    nextStep: "Gerar relatório a partir de clipping_items e salvar no Drive.",
  },
  {
    id: "governance",
    title: "Governança e integrações",
    status: "next",
    description: "RBAC, domínios de envio, reputação, WhatsApp e políticas de automação.",
    nextStep: "Adicionar configurações de domínio e reputação de e-mail.",
  },
]

export function communicationModuleStatusLabel(status: CommunicationModuleStatus) {
  switch (status) {
    case "active":
      return "ativo"
    case "foundation":
      return "fundação pronta"
    default:
      return "próximo"
  }
}
