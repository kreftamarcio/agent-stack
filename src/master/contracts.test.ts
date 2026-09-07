import { describe, it } from "node:test";
import assert from "node:assert";
import {
  CLICKUP_SKILLS_CATALOG,
  ClickUpSkillReferenceSchema,
  MasterInvocationRequestSchema,
  MasterInvocationResponseSchema,
  resolveSkillForIntent,
} from "./contracts.js";

describe("🧠 Q1 Agent Stack — Contratos Centralizadores Mestre", () => {
  it("deve validar que o catálogo possui todas as skills canônicas do ClickUp mapeadas", () => {
    assert(CLICKUP_SKILLS_CATALOG.length >= 50, "Catálogo deve conter pelo menos 50 skills mapeadas");
    for (const skill of CLICKUP_SKILLS_CATALOG) {
      const parsed = ClickUpSkillReferenceSchema.parse(skill);
      assert.strictEqual(parsed.id, skill.id);
      assert(parsed.clickupUrl.startsWith("https://app.clickup.com/t/"));
      assert(parsed.maxAttempts <= 3);
    }
  });

  it("deve validar o schema de MasterInvocationRequestSchema", () => {
    const validRequest = {
      requestId: "a0000000-0000-0000-0000-000000000001",
      caller: "ClickUpBrainOrchestrator",
      targetFamily: "security",
      targetSkillId: "kernel-de-confianca",
      intent: "Executar auditoria de evidência fática e governança agêntica",
      payload: { claims: ["claim1", "claim2"] },
      context: {
        environment: "production",
        repoId: "86161811",
        clickupTaskMaster: "z9c630jzba",
      },
    };
    const parsed = MasterInvocationRequestSchema.parse(validRequest);
    assert.strictEqual(parsed.targetSkillId, "kernel-de-confianca");
  });

  it("deve validar o schema de MasterInvocationResponseSchema", () => {
    const validResponse = {
      requestId: "a0000000-0000-0000-0000-000000000001",
      status: "EXECUTED",
      resolvedSkillId: "kernel-de-confianca",
      family: "security",
      verdict: "PASS",
      confidenceLevel: "comprovado",
      executionHash: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
      attemptsUsed: 1,
      output: { result: "All 8 gates passed" },
      auditLog: ["Gate 1: intent frozen", "Gate 8: verdict PASS"],
      timestamp: new Date().toISOString(),
    };
    const parsed = MasterInvocationResponseSchema.parse(validResponse);
    assert.strictEqual(parsed.status, "EXECUTED");
  });

  it("deve resolver semanticamente intenções para skills canônicas", () => {
    const r1 = resolveSkillForIntent("Quero fazer a clipagem de mídia de jornais");
    assert(r1 !== undefined);
    assert.strictEqual(r1.id, "tacoclip");

    const r2 = resolveSkillForIntent("Necessário verificar governança agêntica e contenção de risco");
    assert(r2 !== undefined);
    assert.strictEqual(r2.id, "kernel-de-confianca");

    const r3 = resolveSkillForIntent("Calcular priorização de backlog com cálculo ice rice");
    assert(r3 !== undefined);
    assert.strictEqual(r3.id, "triagem-ice-rice");

    const r4 = resolveSkillForIntent("Criar inventário de ativos de IA e SBOM");
    assert(r4 !== undefined);
    assert.strictEqual(r4.id, "inventario-ai-bom");
  });
});
