import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  BrainToAntigravitySpecSchema,
  AntigravityToBrainReportSchema,
  validateBrainHandoff,
  evaluateAntigravityHandoff,
} from "./brain-antigravity-handoff.js";

describe("🏛️ Handoff Protocol — Brain (Claude Opus 5) <-> Antigravity (Gemini Executor)", () => {
  it("deve aceitar spec válida com todos os campos obrigatórios e critérios falsificáveis", () => {
    const validSpec = {
      taskId: "TASK-8921",
      spec: "Garantir idempotência na ingestão de skills com validação estrita Zod",
      acceptanceCriteria: [
        "Re-execução com mesma entrada produz exatamente o mesmo hash de estado",
        "Payload com campos desconhecidos é rejeitado com status 400",
      ],
      invariants: [
        "INV-ZOD-BOUNDARY: S.parse(P) deve falhar fechado",
        "INV-IDEMPOTENCY: f(f(x)) === f(x)",
      ],
      redTestTarget: "src/skills-registry/idempotency.test.ts",
      rollbackPlan: "git checkout -- skills/registry.json",
    };

    const res = validateBrainHandoff(validSpec);
    assert.equal(res.success, true);
    assert.ok(res.data);
    assert.equal(res.data?.taskId, "TASK-8921");
  });

  it("deve rejeitar spec sem rollbackPlan ou sem critérios de aceite (fail-closed)", () => {
    const invalidSpec = {
      taskId: "TASK-8921",
      spec: "Fazer algo rápido sem critério",
      acceptanceCriteria: [],
      invariants: ["INV-1"],
      redTestTarget: "test.ts",
    };

    const res = validateBrainHandoff(invalidSpec);
    assert.equal(res.success, false);
    assert.match(res.error || "", /rollbackPlan/);
  });

  it("deve aprovar relatório de Antigravity com os 4 campos factuais obrigatórios (exitCode: 0)", () => {
    const validReport = {
      taskId: "TASK-8921",
      commandExecuted: "npm test",
      exitCode: 0,
      testPassed: "src/contracts/brain-antigravity-handoff.test.ts",
      commitSha: "1ed46d1c",
      status: "COMPLETED",
    };

    const res = evaluateAntigravityHandoff(validReport);
    assert.equal(res.status, "COMPLETED");
    assert.ok(res.data);
  });

  it("deve marcar INCONCLUSIVO se exitCode != 0 ou faltar commitSha", () => {
    const brokenReport = {
      taskId: "TASK-8921",
      commandExecuted: "npm test",
      exitCode: 1, // Falha no terminal
      testPassed: "test.ts",
      commitSha: "1ed46d1c",
      status: "COMPLETED",
    };

    const res = evaluateAntigravityHandoff(brokenReport);
    assert.equal(res.status, "INCONCLUSIVO");
    assert.match(res.error || "", /exitCode/);
  });

  it("deve marcar INCONCLUSIVO se faltar commit SHA factual", () => {
    const missingShaReport = {
      taskId: "TASK-8921",
      commandExecuted: "npm test",
      exitCode: 0,
      testPassed: "test.ts",
      commitSha: "abc", // Muito curto (< 7 chars)
      status: "COMPLETED",
    };

    const res = evaluateAntigravityHandoff(missingShaReport);
    assert.equal(res.status, "INCONCLUSIVO");
    assert.match(res.error || "", /commitSha/);
  });
});
