/**
 * TACOCLIP — MÓDULO DE APURAÇÃO FACTUAL & COLETA SEGURA
 * ========================================================
 * Sanitização SSRF, normalização de links, hashing SHA-256 e evidências.
 */

import { createHash } from "node:crypto";
import {
  EvidenceSchema,
  AtomicClaimSchema,
  type Evidence,
  type AtomicClaim,
  type ClaimType,
} from "./contracts.js";
import { assertSafeFetchTarget, normalizeUrlForDedup } from "./rules.js";

export { assertSafeFetchTarget, normalizeUrlForDedup };

export function computeSha256Hash(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

export function createEvidence(params: {
  evidenceRef: string;
  clientId: string;
  rawText: string;
  extractedAt?: string;
  primarySourceVerified?: boolean;
  identityProof?: string | null;
}): Evidence {
  return EvidenceSchema.parse({
    evidence_ref: params.evidenceRef,
    client_id: params.clientId,
    raw_text: params.rawText,
    extracted_at: params.extractedAt || new Date().toISOString(),
    primary_source_verified: params.primarySourceVerified ?? true,
    identity_proof: params.identityProof || null,
  });
}

export function createAtomicClaim(params: {
  id: string;
  type: ClaimType;
  statement: string;
  evidenceRef?: string | null;
  clientId: string;
}): AtomicClaim {
  return AtomicClaimSchema.parse({
    id: params.id,
    type: params.type,
    statement: params.statement,
    evidence_ref: params.evidenceRef || null,
    client_id: params.clientId,
  });
}
