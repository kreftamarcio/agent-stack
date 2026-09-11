/**
 * Registry de agentes de inteligência TACOCLIP.
 * Fonte única de verdade para UI / health / orquestrador.
 */

import { isGroqConfigured, getGroqKeys } from "@/lib/ai/groq"
import { isRapidApiConfigured, getRapidApiKeys } from "@/lib/rapidapi/client"
import { isVectorConfigured } from "@/lib/leads/vector"
import { isEnrichmentConfigured } from "@/lib/leads/enrichment"
import { isLocalBusinessConfigured } from "@/lib/leads/local-business"
import { isWhatsAppValidatorConfigured } from "@/lib/leads/whatsapp-validate"
import { isMapsExtractor2Configured } from "@/lib/leads/maps-extractor2"
import { driveFeatureEnabled, driveOAuthConfigured } from "@/lib/drive/oauth"
import type { AgentDefinition, AgentId, AgentStatus } from "./types"

export const AGENT_REGISTRY: AgentDefinition[] = [
  {
    id: "health",
    name: "Health Gate",
    role: "Infra",
    description: "Valida Neon, RapidAPI e Upstash antes de gastar cota.",
    required: true,
    isReady: () => Boolean(process.env.DATABASE_URL),
    statusNote: () =>
      process.env.DATABASE_URL ? "Neon configurado" : "DATABASE_URL ausente",
  },
  {
    id: "icp_seed",
    name: "CEO / ICP Seed",
    role: "CEO",
    description: "Garante embedding do ICP no Upstash Vector (namespace tacoclip).",
    required: false,
    isReady: () => isVectorConfigured(),
    statusNote: () =>
      isVectorConfigured() ? "Upstash Vector ON" : "heurística lexical",
  },
  {
    id: "drive_sync",
    name: "CEO / Drive Extract",
    role: "CEO",
    description:
      "Extrai Drive TACO (tokens cifrados, RBAC admin) → clientes + drive_files + textos para agentes.",
    required: false,
    isReady: () => driveOAuthConfigured() && driveFeatureEnabled(),
    statusNote: () =>
      driveOAuthConfigured()
        ? "OAuth OK — admin conecta em /integracoes · sync no ciclo (driveSync)"
        : "GOOGLE_CLIENT_* ausente",
  },
  {
    id: "scout_local",
    name: "Scout Local (Maps)",
    role: "Captura",
    description: "Busca negócios reais via local-business-data (SC/BR).",
    required: false,
    isReady: () => isLocalBusinessConfigured(),
    statusNote: () =>
      isLocalBusinessConfigured()
        ? `RapidAPI keys=${getRapidApiKeys().length}`
        : "RAPIDAPI_KEY ausente",
  },
  {
    id: "verifier",
    name: "Verificador",
    role: "Filtro",
    description: "Pré-filtro barato (sem API) alinhado ao ICP 2026.",
    required: true,
    isReady: () => true,
    statusNote: () => "sempre on",
  },
  {
    id: "enricher",
    name: "Enriquecedor",
    role: "Enrich",
    description: "Contact crawler + Maps details + WA — só se shouldEnrich.",
    required: false,
    isReady: () => isRapidApiConfigured(),
    statusNote: () => {
      const parts = [
        isEnrichmentConfigured() ? "crawler" : null,
        isMapsExtractor2Configured() ? "maps2" : null,
        isWhatsAppValidatorConfigured() ? "wa" : null,
      ].filter(Boolean)
      return parts.length ? parts.join(" · ") : "off"
    },
  },
  {
    id: "scorer",
    name: "Score Semântico",
    role: "IA/Vector",
    description: "Similaridade Upstash vs ICP; fallback heurístico.",
    required: true,
    isReady: () => true,
    statusNote: () =>
      isVectorConfigured() ? "vector" : "heurística (sem Upstash)",
  },
  {
    id: "persister",
    name: "Persistência",
    role: "DB",
    description: "Grava agency_leads + activity_log multi-tenant.",
    required: true,
    isReady: () => Boolean(process.env.DATABASE_URL),
  },
  {
    id: "analyst",
    name: "Lu Toledo (Chat)",
    role: "Analista",
    description: "Chat estratégico sobre cobertura (Groq).",
    required: false,
    isReady: () => isGroqConfigured(),
    statusNote: () =>
      isGroqConfigured()
        ? `Groq keys=${getGroqKeys().length} · modelo chat ativo`
        : "GROQ_API_KEY ausente",
  },
]

export function getAgent(id: AgentId): AgentDefinition | undefined {
  return AGENT_REGISTRY.find((a) => a.id === id)
}

export function resolveAgentStatus(def: AgentDefinition): AgentStatus {
  if (!def.isReady()) return def.required ? "offline" : "optional"
  return "ready"
}

export function listAgentsWithStatus() {
  return AGENT_REGISTRY.map((def) => ({
    ...def,
    status: resolveAgentStatus(def),
    note: def.statusNote?.() ?? "",
    ready: def.isReady(),
  }))
}
