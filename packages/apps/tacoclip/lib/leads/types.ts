/** Tipos do pipeline de leads — multi-agente TACOCLIP */

export type LeadStatus =
  | "raw"
  | "discarded"
  | "verified"
  | "enriched"
  | "qualified"
  | "exported"

export type RawLead = {
  id?: string
  name: string
  title: string
  company: string
  industry?: string
  linkedinUrl?: string
  email?: string
  phone?: string
  location?: string
  companySize?: string
  website?: string
  source?: string
  raw?: Record<string, unknown>
}

export type VerificationResult = {
  isValid: boolean
  score: number
  reasons: string[]
  /** Só chama RapidAPI se true */
  shouldEnrich: boolean
}

export type EnrichedLead = RawLead & {
  email?: string
  phone?: string
  seniority?: string
  companySize?: string
  estimatedRevenue?: string
  enrichmentProvider?: string
  enrichedAt?: string
}

export type SemanticScoreResult = {
  score: number
  similarCount: number
  topMatches: Array<{ id: string; score: number }>
  method: "vector" | "heuristic"
}

export type ProcessLeadResult =
  | {
      status: "discarded"
      phase: "verify" | "semantic"
      score: number
      reasons?: string[]
      lead?: RawLead
    }
  | {
      status: "qualified"
      lead: EnrichedLead
      verificationScore: number
      semanticScore: number
      finalScore: number
      reasons: string[]
      enriched: boolean
    }
