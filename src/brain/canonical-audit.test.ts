import { describe, it } from "node:test";
import assert from "node:assert";
import {
  CanonicalVerbResolver,
  CanonicalVerbDecision,
  CanonicalAuditExecutionSchema,
} from "./canonical-audit.js";

describe("Canonical Verb & Audit Engine (ClickUp Brain Standard)", () => {
  it("deve resolver 'extract' diferenciando falsos sinônimos (read, parse)", () => {
    const decision = CanonicalVerbResolver.resolve("extract", "Extração de repositórios do GitHub");

    assert.strictEqual(decision.preferredTerm, "extract");
    assert.strictEqual(decision.intentFamily, "TRANSFORMATION");
    assert.strictEqual(decision.verdict, "PASS");
    assert.ok(decision.falseSynonyms.some((f) => f.term === "read"));
  });

  it("deve resolver 'audit' diferenciando falsos sinônimos (review, check)", () => {
    const decision = CanonicalVerbResolver.resolve("audit", "Auditoria de segurança e supply chain");

    assert.strictEqual(decision.preferredTerm, "audit");
    assert.strictEqual(decision.intentFamily, "ASSESSMENT");
    assert.strictEqual(decision.verdict, "PASS");
    assert.ok(decision.falseSynonyms.some((f) => f.term === "review"));
  });

  it("deve validar o schema de execução em lote (CanonicalAuditExecutionSchema)", () => {
    const sampleBatch = {
      scope: "Auditoria GitHub Q1 Digital",
      analyzed_units: 1,
      detected_occurrences: 2,
      false_synonyms: 1,
      inconclusive_units: 0,
      segments: [
        {
          source_segment: "git clone / fetch",
          original_expression: "fetch",
          intent_family: "ACQUISITION" as const,
          preferred_term: "fetch",
          false_synonym: "extract",
          semantic_delta: "Busca de rede sem seleção semântica",
          technical_justification: "Conforme ISO/IEC/IEEE 24765",
          corrected_expression: "fetch repository metadata",
          downstream_impact: ["Prevenção de sobrecarga de memória"],
          evidence: ["git clone --depth 1"],
          confidence: 0.99,
          verdict: "PASS" as const,
        },
      ],
      aggregate: {
        canonical_terms: [{ term: "fetch", count: 1 }],
        false_synonym_pairs: [{ used: "extract", preferred: "fetch", count: 1 }],
        systemic_patterns: ["Prevenção de ambiguidade em operações de rede"],
        unresolved_gaps: [],
        final_verdict: "PASS" as const,
      },
    };

    const parsed = CanonicalAuditExecutionSchema.parse(sampleBatch);
    assert.strictEqual(parsed.final_verdict, undefined); // aggregate.final_verdict is parsed
    assert.strictEqual(parsed.aggregate.final_verdict, "PASS");
  });
});
