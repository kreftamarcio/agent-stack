import test from "node:test";
import assert from "node:assert/strict";
import {
  KernelExecutionReportSchema,
  KernelConfidenceVerdictSchema,
  AiBomSchema,
  TriagemPriorizacaoSchema,
  IceItemSchema,
  RiceItemSchema,
} from "./contracts.js";

test("Governance Contracts — KernelDeConfianca valida relatório e vereditos", () => {
  const validReport = {
    verdict: "PASS" as const,
    facts: ["Pipeline CI executou com sucesso commit d71661b"],
    inferences: ["Ambiente estável para deploy"],
    gaps: [],
    executedAction: "Liberar build de produção",
    evidenceRefs: ["gitlab:pipeline:#2825219518"],
    residualRisk: "Mínimo, coberto por testes unitários",
    nextSafeStep: "Notificar time via webhook",
  };

  const parsed = KernelExecutionReportSchema.parse(validReport);
  assert.equal(parsed.verdict, "PASS");
  assert.equal(parsed.facts.length, 1);

  assert.throws(() =>
    KernelExecutionReportSchema.parse({
      ...validReport,
      verdict: "INVALID_VERDICT",
    })
  );
});

test("Governance Contracts — AiBomSchema valida inventário estrito de IA", () => {
  const validBom = {
    system: "Q1 Copilot",
    environment: "production",
    owner: "Sheena Brantley",
    components: [
      {
        name: "Claude 3.5 Sonnet",
        type: "model" as const,
        version: "20241022",
        provenance: "Anthropic API",
        permissions: ["read", "infer"],
        dataClasses: ["internal", "code"],
        externalEffects: false,
      },
      {
        name: "clickup-mcp",
        type: "tool" as const,
        version: "1.0.0",
        provenance: "Q1 MCP Suite",
        permissions: ["task:read", "task:write"],
        dataClasses: ["tasks", "comments"],
        externalEffects: true,
      },
    ],
    relations: [
      {
        from: "Claude 3.5 Sonnet",
        to: "clickup-mcp",
        data: "task_id payload",
      },
    ],
    findings: [
      {
        severity: "P2" as const,
        evidence: "Permissão write requer auditoria humana em produção",
        action: "Adicionar gate de aprovação",
        owner: "Security Lead",
      },
    ],
    gaps: ["Telemetria de latência granular ausente"],
  };

  const parsed = AiBomSchema.parse(validBom);
  assert.equal(parsed.system, "Q1 Copilot");
  assert.equal(parsed.components.length, 2);
  assert.equal(parsed.findings[0].severity, "P2");

  assert.throws(() =>
    AiBomSchema.parse({
      ...validBom,
      components: [
        {
          name: "Invalid Component",
          type: "unknown_type",
          version: null,
          provenance: null,
          permissions: [],
          dataClasses: [],
          externalEffects: false,
        },
      ],
    })
  );
});

test("Governance Contracts — TriagemPriorizacaoSchema valida ICE e RICE", () => {
  const validIce = {
    decisionContext: "Priorização de Sprint Q1 2026",
    framework: "ICE" as const,
    timeHorizon: "Sprint 42 (14 dias)",
    items: [
      {
        id: "feat-001",
        title: "Integrar MCP GitLab",
        impact: 9,
        confidence: 8,
        ease: 8,
        score: 576,
        evidenceOrRationale: "Reduz tempo de auditoria manual em 70%",
      },
      {
        id: "feat-002",
        title: "Refatorar CSS do portal",
        impact: 4,
        confidence: 6,
        ease: 9,
        score: 216,
        evidenceOrRationale: "Débito técnico de baixa visibilidade",
      },
    ],
    recommendedCutoffIndex: 1,
    externalConstraints: ["Congelamento de release em 2026-09-15"],
    sensitivityNotes: "Se a API do GitLab mudar, facilidade cai de 8 para 4.",
  };

  const parsedIce = TriagemPriorizacaoSchema.parse(validIce);
  assert.equal(parsedIce.framework, "ICE");
  assert.equal(parsedIce.items.length, 2);

  const validRice = {
    decisionContext: "Priorização Anual de Produto",
    framework: "RICE" as const,
    timeHorizon: "Ano Fiscal 2026",
    items: [
      {
        id: "prod-001",
        title: "Motor Tacoclip Automatizado",
        reach: 500,
        impact: 3,
        confidence: 0.9,
        effort: 2,
        score: 675,
        evidenceOrRationale: "500 clientes ativos de assessoria de imprensa",
      },
    ],
    recommendedCutoffIndex: 0,
    externalConstraints: ["Depende de infraestrutura de rede resiliente"],
    sensitivityNotes: "Sensível ao custo de chamadas LLM",
  };

  const parsedRice = TriagemPriorizacaoSchema.parse(validRice);
  assert.equal(parsedRice.framework, "RICE");
  assert.equal(parsedRice.items.length, 1);
});
