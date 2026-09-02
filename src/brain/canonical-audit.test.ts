import { describe, it } from "node:test";
import assert from "node:assert";
import {
  CanonicalVerbResolver,
  CanonicalVerbDecision,
  CanonicalAuditExecutionSchema,
  AuthenticatedEvalPreflightEvaluator,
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

  it("deve retornar ALLOW quando todos os requisitos do preflight autenticado forem atendidos", () => {
    const preflight = AuthenticatedEvalPreflightEvaluator.evaluate({
      evalId: crypto.randomUUID(),
      targetUrl: "http://127.0.0.1:8765",
      requiredRuntimes: ["node", "playwright"],
      availableRuntimes: ["node", "playwright", "crawlee"],
      credentialsIsolated: true,
      csrfProtected: true,
      sessionRevocationSupported: true,
      trajectoriesCount: 20,
    });

    assert.strictEqual(preflight.decision, "ALLOW");
    assert.strictEqual(preflight.checksPassed, 5);
    assert.strictEqual(preflight.blockedReasons.length, 0);
  });

  it("deve retornar BLOCK (sem reprovar ferramenta) quando runtime estiver ausente", () => {
    const preflight = AuthenticatedEvalPreflightEvaluator.evaluate({
      evalId: crypto.randomUUID(),
      targetUrl: "http://127.0.0.1:8765",
      requiredRuntimes: ["node", "chromium", "crawlee", "crawl4ai"],
      availableRuntimes: ["node"],
      credentialsIsolated: true,
      csrfProtected: true,
      sessionRevocationSupported: true,
      trajectoriesCount: 140,
    });

    assert.strictEqual(preflight.decision, "BLOCK");
    assert.ok(preflight.blockedReasons.some((r) => r.includes("Runtimes obrigatórios ausentes")));
    assert.strictEqual(
      preflight.invariantNote,
      "BLOCK não reprova a ferramenta candidata; reflete ausência de infraestrutura ou violação de isolamento."
    );
  });

  it("deve retornar BLOCK se credenciais não estiverem isoladas ou faltar CSRF", () => {
    const preflight = AuthenticatedEvalPreflightEvaluator.evaluate({
      evalId: crypto.randomUUID(),
      targetUrl: "http://127.0.0.1:8765",
      requiredRuntimes: ["node"],
      availableRuntimes: ["node"],
      credentialsIsolated: false,
      csrfProtected: false,
      sessionRevocationSupported: false,
      trajectoriesCount: 20,
    });

    assert.strictEqual(preflight.decision, "BLOCK");
    assert.strictEqual(preflight.blockedReasons.length, 3);
  });
});
