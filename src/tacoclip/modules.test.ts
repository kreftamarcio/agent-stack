import test from "node:test";
import assert from "node:assert/strict";

import { matchesTerritory, validateScope } from "./territorio.js";
import {
  computeSha256Hash,
  createEvidence,
  createAtomicClaim,
  assertSafeFetchTarget,
  normalizeUrlForDedup,
} from "./apuracao.js";
import {
  classifyChannel,
  buildClippingReport,
} from "./editor.js";
import { evaluateDecisions } from "./avaliacao.js";
import type { Candidate, MatchDecision } from "./contracts.js";

test("TACOCLIP Território — deve validar escopo e casar território respeitando exclusões", () => {
  const scope = validateScope({
    territory: "Curitiba Metropolitana",
    channels: ["EARNED"],
    startDate: "2026-09-01T00:00:00Z",
    endDate: "2026-09-06T23:59:59Z",
    keywords: ["Prefeitura", "Transportes"],
    client_id: "client-cwb",
  });
  assert.equal(scope.territory, "Curitiba Metropolitana");

  // Casamento positivo
  assert.equal(
    matchesTerritory("Notícia sobre obras em Curitiba e região", "Curitiba"),
    true
  );

  // Termo excluído impede casamento
  assert.equal(
    matchesTerritory(
      "Acidente na rodovia em Curitiba envolvendo caminhão de carga",
      "Curitiba",
      ["acidente", "polícia"]
    ),
    false
  );
});

test("TACOCLIP Apuração — hashing SHA-256 e criação estrita de evidências e claims", () => {
  const text = "Investimento aprovado para modernização do hospital municipal.";
  const hash = computeSha256Hash(text);
  assert.equal(hash.length, 64);

  const evidence = createEvidence({
    evidenceRef: "ev-proof-hospital-01",
    clientId: "client-saude",
    rawText: text,
    extractedAt: "2026-09-06T12:00:00Z",
    primarySourceVerified: true,
    identityProof: "proof-signature-valid",
  });
  assert.equal(evidence.client_id, "client-saude");

  // Claim FACT com evidenceRef válido passa
  const claimFact = createAtomicClaim({
    id: "claim-001",
    type: "FACT",
    statement: "50 leitos adicionais serão entregues até dezembro.",
    evidenceRef: "ev-proof-hospital-01",
    clientId: "client-saude",
  });
  assert.equal(claimFact.type, "FACT");

  // Claim FACT sem evidenceRef falha
  assert.throws(() =>
    createAtomicClaim({
      id: "claim-002",
      type: "FACT",
      statement: "Afirmação sem evidência comprovada.",
      evidenceRef: null,
      clientId: "client-saude",
    })
  );
});

test("TACOCLIP Editor — classificação de canais e emissão de relatório reconciliado", () => {
  assert.equal(
    classifyChannel("https://g1.globo.com/pr/parana/noticia.ghtml"),
    "EARNED"
  );
  assert.equal(
    classifyChannel("https://x.com/prefeituracwb/status/123456"),
    "SHARED"
  );
  assert.equal(
    classifyChannel("https://www.curitiba.pr.gov.br/noticias", { isClientDomain: true }),
    "OWNED"
  );

  const candidate: Candidate = {
    status: "candidate",
    id: "cand-rel-1",
    title: "Parceria público-privada assinada",
    url: "https://noticias.pr.gov.br/ppp",
    client_id: "client-alpha",
    published_at: {
      iso: "2026-09-06T10:00:00Z",
      source: "Portal PR",
      precision: "exact",
    },
    channel: "OWNED",
    claims: [],
    evidence: [],
  };

  const decision: MatchDecision = {
    decision: "ACCEPT",
    reason: "Entidade do cliente identificada no título",
    matchedEntities: ["Secretaria de Inovação"],
    confidence: "forte-evidência",
    isHomonym: false,
    client_id: "client-alpha",
  };

  const report = buildClippingReport({
    reportId: "rep-20260906-01",
    clientId: "client-alpha",
    items: [candidate],
    decisions: [decision],
    generatedAt: "2026-09-06T12:00:00Z",
  });

  assert.equal(report.totalItems, 1);
  assert.equal(report.acceptedCount, 1);
  assert.equal(report.reviewCount, 0);
  assert.equal(report.rejectedCount, 0);
});

test("TACOCLIP Avaliação — cálculo determinístico de precisão, revocação e homônimos", () => {
  const decisions: MatchDecision[] = [
    {
      decision: "ACCEPT",
      reason: "Entidade exata",
      matchedEntities: ["Empresa X"],
      confidence: "comprovado",
      isHomonym: false,
      client_id: "c1",
    },
    {
      decision: "REJECT",
      reason: "Fora de escopo",
      matchedEntities: [],
      confidence: "forte-evidência",
      isHomonym: false,
      client_id: "c1",
    },
    {
      decision: "REVIEW",
      reason: "Possível homônimo",
      matchedEntities: ["Empresa X Ltda"],
      confidence: "evidência-fraca",
      isHomonym: true,
      client_id: "c1",
    },
  ];

  const groundTruth = [
    { candidateId: "1", expectedVerdict: "ACCEPT" as const, isHomonym: false },
    { candidateId: "2", expectedVerdict: "REJECT" as const, isHomonym: false },
    { candidateId: "3", expectedVerdict: "REVIEW" as const, isHomonym: true },
  ];

  const evalResult = evaluateDecisions(decisions, groundTruth, "eval-dev-01");
  assert.equal(evalResult.evalId, "eval-dev-01");
  assert.equal(evalResult.totalFixtures, 3);
  assert.equal(evalResult.correctDecisions, 3);
  assert.equal(evalResult.falseAcceptCount, 0);
  assert.equal(evalResult.passed, true);
});
