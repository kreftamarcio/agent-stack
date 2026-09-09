/**
 * TACOCLIP — MÓDULO DE APURAÇÃO FACTUAL & COLETA SEGURA
 * ========================================================
 * Sanitização SSRF, normalização de links, hashing SHA-256 e evidências.
 */
import { createHash } from "node:crypto";
import { EvidenceSchema, AtomicClaimSchema, } from "./contracts.js";
import { assertSafeFetchTarget, normalizeUrlForDedup } from "./rules.js";
export { assertSafeFetchTarget, normalizeUrlForDedup };
export function computeSha256Hash(content) {
    return createHash("sha256").update(content, "utf8").digest("hex");
}
export function createEvidence(params) {
    return EvidenceSchema.parse({
        evidence_ref: params.evidenceRef,
        client_id: params.clientId,
        raw_text: params.rawText,
        extracted_at: params.extractedAt || new Date().toISOString(),
        primary_source_verified: params.primarySourceVerified ?? true,
        identity_proof: params.identityProof || null,
    });
}
export function createAtomicClaim(params) {
    return AtomicClaimSchema.parse({
        id: params.id,
        type: params.type,
        statement: params.statement,
        evidence_ref: params.evidenceRef || null,
        client_id: params.clientId,
    });
}
