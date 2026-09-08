/** Tipos do sistema multi-agente de inteligência TACOCLIP (+43%) */

export type AgentId =
  | "health"
  | "icp_seed"
  | "drive_sync"
  | "scout_local"
  | "verifier"
  | "enricher"
  | "scorer"
  | "persister"
  | "analyst"

export type AgentStatus = "ready" | "degraded" | "offline" | "optional"

export type AgentResult<T = unknown> =
  | {
      ok: true
      agent: AgentId
      durationMs: number
      data: T
      attempts?: number
      skipped?: boolean
      note?: string
    }
  | {
      ok: false
      agent: AgentId
      durationMs: number
      error: string
      attempts?: number
      skipped?: boolean
      fatal?: boolean
    }

export type CyclePhase =
  | "health"
  | "icp_seed"
  | "drive_sync"
  | "scout_local"
  | "pipeline"
  | "persist_report"

export type AgentCycleOptions = {
  /** Rodar scout local-business (RapidAPI) */
  scout?: boolean
  hubId?: string
  query?: string
  scoutLimit?: number
  /**
   * Extrair/indexar Google Drive da TACO (protegido).
   * Usa tokens cifrados por org — nunca expõe ao client.
   */
  driveSync?: boolean
  driveExtractText?: boolean
  driveMaxPages?: number
  /** Leads manuais extras no mesmo ciclo */
  leads?: Array<{
    name: string
    title?: string
    company: string
    industry?: string
    email?: string
    phone?: string
    website?: string
    linkedinUrl?: string
    source?: string
  }>
  /** Processar leads scoutados (default true se scout) */
  processScout?: boolean
}

export type PipelineStats = {
  total: number
  qualified: number
  discarded: number
  enrichCalls: number
  enrichSaved: number
}

export type AgentCycleReport = {
  cycleId: string
  organizationId: string
  startedAt: string
  finishedAt: string
  durationMs: number
  ok: boolean
  phases: AgentResult[]
  stats?: PipelineStats
  summary: string
}

export type AgentDefinition = {
  id: AgentId
  name: string
  role: string
  description: string
  required: boolean
  /** Checagem síncrona de env / feature */
  isReady: () => boolean
  statusNote?: () => string
}
