import test from "node:test";
import assert from "node:assert/strict";
import {
  TacoClipChannelSchema,
  TacoClipConfidenceSchema,
  MatchVerdictSchema,
  ScopeSchema,
  BriefingSchema,
  EvidenceSchema,
  AtomicClaimSchema,
  PlacementSchema,
  CandidateSchema,
  MatchDecisionSchema,
  RunStateSchema,
  EvaluationResultSchema,
  ClippingReportSchema,
} from "./contracts.js";

test("TACOCLIP Contracts — enums canônicos e restrições estritas", () => {
  const validChannels = [
    "EARNED",
    "SHARED",
    "OWNED",
    "AGENDA",
    "BROADCAST",
    "RELATED",
    "UNMEASURED",
  ];
  for (const ch of validChannels) {
    assert.equal(TacoClipChannelSchema.parse(ch), ch);
  }
  assert.throws(() => TacoClipChannelSchema.parse("INVALID_CHANNEL"));

  assert.equal(MatchVerdictSchema.parse("ACCEPT"), "ACCEPT");
  assert.equal(MatchVerdictSchema.parse("REVIEW"), "REVIEW");
  assert.equal(MatchVerdictSchema.parse("REJECT"), "REJECT");
  assert.throws(() => MatchVerdictSchema.parse("MAYBE"));

  assert.equal(TacoClipConfidenceSchema.parse("comprovado"), "comprovado");
  assert.throws(() => TacoClipConfidenceSchema.parse("duvidoso"));
});

test("TACOCLIP Contracts — ScopeSchema valida isolamento, canais e janela temporal", () => {
  const validScope = {
    territory: "Curitiba Metropolitana",
    channels: ["EARNED" as const, "OWNED" as const],
    startDate: "2026-09-01T00:00:00Z",
    endDate: "2026-09-06T23:59:59Z",
    keywords: ["Prefeitura de Curitiba", "Mobilidade Urbana"],
    client_id: "cliente-alfa",
  };

  const parsed = ScopeSchema.parse(validScope);
  assert.equal(parsed.client_id, "cliente-alfa");
  assert.equal(parsed.channels.length, 2);

  // Rejeita timestamp não UTC Z
  assert.throws(() =>
    ScopeSchema.parse({
      ...validScope,
      startDate: "2026-09-01 00:00:00",
    })
  );

  // Rejeita campos desconhecidos
  assert.throws(() =>
    ScopeSchema.parse({
      ...validScope,
      extra_unauthorized_field: 123,
    })
  );
});

test("TACOCLIP Contracts — BriefingSchema valida guardrails e diretrizes editoriais", () => {
  const validScope = {
    territory: "CWB",
    channels: ["EARNED" as const],
    startDate: "2026-09-01T00:00:00Z",
    endDate: "2026-09-06T23:59:59Z",
    keywords: ["Prefeitura de Curitiba"],
    client_id: "cliente-alfa",
  };

  const validBriefing = {
    briefingId: "brief-20260906-001",
    client_id: "cliente-alfa",
    scope: validScope,
    targetEntities: ["Prefeitura de Curitiba", "Secretaria de Obras"],
    exclusionKeywords: ["crime", "futebol amador"],
    guardrails: {
      maxAttempts: 3,
      timeoutMs: 30000,
      evidenceRequired: true,
      humanApprovalForWrites: false,
    },
  };

  const parsed = BriefingSchema.parse(validBriefing);
  assert.equal(parsed.briefingId, "brief-20260906-001");

  // maxAttempts > 3 deve ser estritamente rejeitado
  assert.throws(() =>
    BriefingSchema.parse({
      ...validBriefing,
      guardrails: {
        ...validBriefing.guardrails,
        maxAttempts: 4,
      },
    })
  );

  // evidenceRequired false deve ser rejeitado
  assert.throws(() =>
    BriefingSchema.parse({
      ...validBriefing,
      guardrails: {
        ...validBriefing.guardrails,
        evidenceRequired: false,
      },
    })
  );
});

test("TACOCLIP Contracts — EvidenceSchema e AtomicClaimSchema com invariantes de grounding", () => {
  const validEvidence = {
    evidence_ref: "ev-proof-20260906-001",
    client_id: "cliente-alfa",
    raw_text: "O prefeito assinou o termo de cooperação para a infraestrutura.",
    extracted_at: "2026-09-06T12:00:00Z",
    primary_source_verified: true,
    identity_proof: "proof-sha256-verified-by-audit",
  };

  const parsedEv = EvidenceSchema.parse(validEvidence);
  assert.equal(parsedEv.client_id, "cliente-alfa");

  // AtomicClaim do tipo FACT exige obrigatoriamente evidence_ref não nulo
  const validFactClaim = {
    id: "claim-01",
    type: "FACT" as const,
    statement: "Investimento de 50 milhões na malha rodoviária anunciado.",
    evidence_ref: "ev-proof-20260906-001",
    client_id: "cliente-alfa",
  };
  const parsedClaim = AtomicClaimSchema.parse(validFactClaim);
  assert.equal(parsedClaim.type, "FACT");

  // Rejeita FACT sem evidence_ref
  assert.throws(() =>
    AtomicClaimSchema.parse({
      ...validFactClaim,
      evidence_ref: null,
    })
  );

  // OPINION permite evidence_ref nulo
  const validOpinionClaim = {
    id: "claim-02",
    type: "OPINION" as const,
    statement: "Especialistas acreditam que a obra deve atrasar no inverno.",
    evidence_ref: null,
    client_id: "cliente-alfa",
  };
  const parsedOpinion = AtomicClaimSchema.parse(validOpinionClaim);
  assert.equal(parsedOpinion.type, "OPINION");
});

test("TACOCLIP Contracts — CandidateSchema discrimina status 'candidate' vs 'validated'", () => {
  const candidateItem = {
    status: "candidate" as const,
    id: "cand-001",
    title: "Nova linha de ônibus intermunicipal entra em operação",
    url: "https://noticias.pr.gov.br/onibus-nova-linha",
    client_id: "cliente-alfa",
    published_at: {
      iso: "2026-09-06T10:00:00Z",
      source: "Portal Oficial PR",
      precision: "exact" as const,
    },
    channel: "OWNED" as const,
    claims: [],
    evidence: [],
  };

  // Status candidate aceita sem evidências
  const parsedCand = CandidateSchema.parse(candidateItem);
  assert.equal(parsedCand.status, "candidate");

  // Status validated sem evidências DEVE falhar
  assert.throws(() =>
    CandidateSchema.parse({
      ...candidateItem,
      status: "validated",
      evidence: [],
    })
  );

  // Status validated com evidência mas sem identity_proof DEVE falhar
  assert.throws(() =>
    CandidateSchema.parse({
      ...candidateItem,
      status: "validated",
      evidence: [
        {
          evidence_ref: "ev-12345678",
          client_id: "cliente-alfa",
          raw_text: "Texto da notícia original...",
          extracted_at: "2026-09-06T10:05:00Z",
          primary_source_verified: true,
          identity_proof: null,
        },
      ],
    })
  );

  // Status validated com evidência e identity_proof DEVE passar
  const validatedItem = {
    ...candidateItem,
    status: "validated" as const,
    evidence: [
      {
        evidence_ref: "ev-12345678",
        client_id: "cliente-alfa",
        raw_text: "Texto da notícia original...",
        extracted_at: "2026-09-06T10:05:00Z",
        primary_source_verified: true,
        identity_proof: "id-proof-signature-12345",
      },
    ],
  };
  const parsedVal = CandidateSchema.parse(validatedItem);
  assert.equal(parsedVal.status, "validated");
});

test("TACOCLIP Contracts — ClippingReportSchema reconcilia contagens e isola clientes", () => {
  const client_id = "cliente-beta";
  const item = {
    status: "candidate" as const,
    id: "cand-101",
    title: "Auditoria contábil finalizada",
    url: "https://financas.exemplo.com/relatorio",
    client_id: client_id,
    published_at: {
      iso: "2026-09-06T15:00:00Z",
      source: "Finanças Exemplo",
      precision: "day" as const,
    },
    channel: "EARNED" as const,
    claims: [],
    evidence: [],
  };

  const decision = {
    decision: "ACCEPT" as const,
    reason: "Entidade do cliente mencionada diretamente",
    matchedEntities: ["Cliente Beta Participações"],
    confidence: "forte-evidência" as const,
    isHomonym: false,
    client_id: client_id,
  };

  const validReport = {
    reportId: "rep-001",
    client_id: client_id,
    totalItems: 1,
    acceptedCount: 1,
    reviewCount: 0,
    rejectedCount: 0,
    items: [item],
    decisions: [decision],
    generatedAt: "2026-09-06T16:00:00Z",
  };

  const parsedReport = ClippingReportSchema.parse(validReport);
  assert.equal(parsedReport.totalItems, 1);

  // Rejeita soma divergente: totalItems != accepted + review + rejected
  assert.throws(() =>
    ClippingReportSchema.parse({
      ...validReport,
      totalItems: 2, // divergente
    })
  );

  // Rejeita violação de isolamento multi-tenant (item com client_id diferente)
  assert.throws(() =>
    ClippingReportSchema.parse({
      ...validReport,
      items: [{ ...item, client_id: "cliente-outro" }],
    })
  );
});
