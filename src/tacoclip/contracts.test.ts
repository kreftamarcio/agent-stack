import test from "node:test";
import assert from "node:assert/strict";
import {
  TacoClipChannelSchema,
  TacoClipItemSchema,
  TacoClipTerritorySchema,
  TacoClipEditorialBriefingSchema,
} from "./contracts.js";

test("TACOCLIP — deve validar os enums canônicos de canal de mídia", () => {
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
});

test("TACOCLIP — deve validar um item de clipping válido e rejeitar campos desconhecidos", () => {
  const validItem = {
    id: "clip-001",
    title: "Anúncio de Expansão da Fibra Óptica Regional",
    url: "https://noticias.exemplo.com.br/fibra-optica",
    channel: "EARNED" as const,
    territory: "Curitiba-PR",
    sourceName: "Gazeta Regional",
    publishedAt: "2026-09-06T12:00:00Z",
    collectedAt: "2026-09-06T12:30:00Z",
    rawContent: "A operadora anunciou hoje investimentos em infraestrutura...",
    confidence: "comprovado" as const,
    grounded: true,
    primarySourceVerified: true,
  };

  const parsed = TacoClipItemSchema.parse(validItem);
  assert.equal(parsed.id, "clip-001");
  assert.equal(parsed.channel, "EARNED");

  assert.throws(() =>
    TacoClipItemSchema.parse({
      ...validItem,
      extraField: "nao_permitido",
    })
  );
});

test("TACOCLIP — deve validar território e briefing editorial com guardrails", () => {
  const territory = TacoClipTerritorySchema.parse({
    code: "CWB",
    name: "Curitiba Metropolitana",
    stateOrRegion: "Paraná",
    country: "BR",
    primaryOutlets: ["Gazeta do Povo", "Bem Paraná", "Tribuna"],
    monitoringRules: ["infraestrutura", "energia", "tecnologia"],
  });
  assert.equal(territory.code, "CWB");

  const briefing = TacoClipEditorialBriefingSchema.parse({
    briefingId: "brief-20260906",
    date: "2026-09-06",
    territory: "CWB",
    channelsAudited: ["EARNED", "OWNED"],
    items: [],
    curationSummary: "Monitoramento de imprensa e canais oficiais sem incidentes.",
    editorialDecisions: [
      {
        topic: "Infraestrutura",
        rationale: "Forte tração em veículos locais",
        confidence: "forte-evidência",
        selectedChannel: "EARNED",
      },
    ],
    guardrails: {
      maxAttempts: 3,
      timeoutMs: 30000,
      evidenceRequired: true,
      humanApprovalForWrites: false,
    },
  });
  assert.equal(briefing.briefingId, "brief-20260906");
});
