import test from "node:test";
import assert from "node:assert/strict";
import {
  assertSafeFetchTarget,
  normalizeUrlForDedup,
  resolveTemporalInclusion,
  assertClientIsolation,
  decideMatch,
  reconcileCounts,
} from "./rules.js";
import { Briefing, Candidate, ClippingReport, Evidence } from "./contracts.js";

test("TACOCLIP Rules — assertSafeFetchTarget deve bloquear alvos SSRF, metadata e IPs privados", () => {
  const dangerousUrls = [
    "http://localhost:8080/admin",
    "http://127.0.0.1:3000/api",
    "http://169.254.169.254/latest/meta-data",
    "http://10.0.1.50/dashboard",
    "http://192.168.0.1/router",
    "http://172.20.0.5/internal",
    "http://server.corp/internal-docs",
    "file:///etc/passwd",
    "ftp://ftp.local/archive",
  ];

  for (const url of dangerousUrls) {
    assert.throws(
      () => assertSafeFetchTarget(url),
      /rejeitad[ao]|insegur[ao]|inválid[ao]|proibido|privado/i,
      `Deveria ter bloqueado URL perigosa: ${url}`
    );
  }

  // URLs públicas legítimas devem ser aceitas
  assert.equal(assertSafeFetchTarget("https://g1.globo.com/politica/noticia.ghtml"), true);
  assert.equal(assertSafeFetchTarget("https://www1.folha.uol.com.br/mercado/"), true);
});

test("TACOCLIP Rules — normalizeUrlForDedup deve remover parâmetros de tracking e normalizar", () => {
  const dirtyUrl =
    "https://EXEMPLO.COM.br/materia/?utm_source=twitter&utm_medium=social&utm_campaign=eleicoes&fbclid=XYZ123/";
  const clean = normalizeUrlForDedup(dirtyUrl);
  assert.equal(clean, "https://exemplo.com.br/materia");

  const simple = "https://noticia.com.br/artigo/";
  assert.equal(normalizeUrlForDedup(simple), "https://noticia.com.br/artigo");

  // Porta não padrão deve ser preservada para não fundir hosts distintos
  const withPort = "https://noticia.com.br:8443/artigo/";
  assert.equal(normalizeUrlForDedup(withPort), "https://noticia.com.br:8443/artigo");

  // Porta padrão é normalizada pela própria URL e não aparece no resultado
  const defaultPort = "https://noticia.com.br:443/artigo/";
  assert.equal(normalizeUrlForDedup(defaultPort), "https://noticia.com.br/artigo");
});

test("TACOCLIP Rules — resolveTemporalInclusion deve exigir source e validar limites", () => {
  const range = {
    startDate: "2026-09-01T00:00:00Z",
    endDate: "2026-09-07T23:59:59Z",
  };

  // Válido dentro da janela
  const valid = resolveTemporalInclusion(
    {
      iso: "2026-09-05T14:30:00Z",
      source: "data_publicacao_veiculo",
      precision: "exact",
    },
    range
  );
  assert.equal(valid.included, true);
  assert.equal(valid.precisionVerified, true);

  // Sem fonte declarada -> rejeição
  const noSource = resolveTemporalInclusion(
    {
      iso: "2026-09-05T14:30:00Z",
      source: "",
      precision: "exact",
    },
    range
  );
  assert.equal(noSource.included, false);

  // Fora da janela
  const outside = resolveTemporalInclusion(
    {
      iso: "2026-08-20T10:00:00Z",
      source: "crawler_header",
      precision: "day",
    },
    range
  );
  assert.equal(outside.included, false);
});

test("TACOCLIP Rules — assertClientIsolation deve lançar erro em clientes divergentes", () => {
  const evidence: Evidence = {
    evidence_ref: "sha256-abc1234567890",
    client_id: "cliente-alfa",
    raw_text: "Texto da notícia com citação comprovada...",
    extracted_at: "2026-09-06T12:00:00Z",
    primary_source_verified: true,
    identity_proof: "proof-001",
  };

  assert.doesNotThrow(() => assertClientIsolation(evidence, "cliente-alfa"));
  assert.throws(
    () => assertClientIsolation(evidence, "cliente-beta"),
    /Violação crítica de isolamento/
  );
});

test("TACOCLIP Rules — decideMatch deve discriminar homônimos e aceitar positivos limpos", () => {
  const briefing: Briefing = {
    briefingId: "brief-01",
    client_id: "cliente-tech",
    scope: {
      territory: "Brasil",
      channels: ["EARNED"],
      startDate: "2026-09-01T00:00:00Z",
      endDate: "2026-09-07T23:59:59Z",
      keywords: ["Q1 Digital", "Inovação"],
      client_id: "cliente-tech",
    },
    targetEntities: ["Q1 Digital"],
    exclusionKeywords: ["Q1 Motors", "Carros", "Automóveis"],
    guardrails: {
      maxAttempts: 3,
      timeoutMs: 30000,
      evidenceRequired: true,
      humanApprovalForWrites: false,
    },
  };

  // 1. Caso positivo limpo validado
  const positiveCandidate: Candidate = {
    id: "cand-pos-01",
    status: "validated",
    title: "Q1 Digital anuncia novo motor de agentes autônomos para o setor jurídico",
    url: "https://techpress.com.br/noticia-q1-digital",
    client_id: "cliente-tech",
    published_at: {
      iso: "2026-09-06T10:00:00Z",
      source: "veiculo_original",
      precision: "exact",
    },
    channel: "EARNED",
    claims: [
      {
        id: "claim-1",
        type: "FACT",
        statement: "Lançamento de motor de IA para escritórios",
        evidence_ref: "sha256-ref-001-abc",
        client_id: "cliente-tech",
      },
    ],
    evidence: [
      {
        evidence_ref: "sha256-ref-001-abc",
        client_id: "cliente-tech",
        raw_text: "A Q1 Digital realizou o anúncio formal nesta manhã...",
        extracted_at: "2026-09-06T10:30:00Z",
        primary_source_verified: true,
        identity_proof: "cert-primary-001",
      },
    ],
  };

  const decisionPos = decideMatch(positiveCandidate, briefing);
  assert.equal(decisionPos.decision, "ACCEPT");
  assert.equal(decisionPos.isHomonym, false);

  // 2. Caso homônimo / palavra de exclusão
  const homonymCandidate: Candidate = {
    id: "cand-hom-01",
    status: "candidate",
    title: "Q1 Digital abre concessionária e apresenta carros importados",
    url: "https://autonews.com.br/q1-motors",
    client_id: "cliente-tech",
    published_at: {
      iso: "2026-09-06T11:00:00Z",
      source: "portal_veiculos",
      precision: "exact",
    },
    channel: "EARNED",
    claims: [],
    evidence: [],
  };

  const decisionHom = decideMatch(homonymCandidate, briefing);
  assert.equal(decisionHom.decision, "REJECT");
  assert.equal(decisionHom.isHomonym, true);
});

test("TACOCLIP Rules — reconcileCounts deve validar a soma exata de aceitos, revisões e rejeitados", () => {
  const validReport: ClippingReport = {
    reportId: "rep-001",
    client_id: "cliente-01",
    totalItems: 3,
    acceptedCount: 1,
    reviewCount: 1,
    rejectedCount: 1,
    items: [
      {
        id: "item-1",
        status: "candidate",
        title: "Notícia 1",
        url: "https://news.com/1",
        client_id: "cliente-01",
        published_at: { iso: "2026-09-06T00:00:00Z", source: "feed", precision: "day" },
        channel: "EARNED",
        claims: [],
        evidence: [],
      },
      {
        id: "item-2",
        status: "candidate",
        title: "Notícia 2",
        url: "https://news.com/2",
        client_id: "cliente-01",
        published_at: { iso: "2026-09-06T00:00:00Z", source: "feed", precision: "day" },
        channel: "EARNED",
        claims: [],
        evidence: [],
      },
      {
        id: "item-3",
        status: "candidate",
        title: "Notícia 3",
        url: "https://news.com/3",
        client_id: "cliente-01",
        published_at: { iso: "2026-09-06T00:00:00Z", source: "feed", precision: "day" },
        channel: "EARNED",
        claims: [],
        evidence: [],
      },
    ],
    decisions: [
      { decision: "ACCEPT", reason: "ok", matchedEntities: ["Q1"], confidence: "comprovado", isHomonym: false, client_id: "cliente-01" },
      { decision: "REVIEW", reason: "rev", matchedEntities: ["Q1"], confidence: "plausível", isHomonym: false, client_id: "cliente-01" },
      { decision: "REJECT", reason: "rej", matchedEntities: [], confidence: "comprovado", isHomonym: false, client_id: "cliente-01" },
    ],
    generatedAt: "2026-09-06T18:00:00Z",
  };

  assert.equal(reconcileCounts(validReport), true);
});
