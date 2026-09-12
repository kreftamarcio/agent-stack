import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import yaml from "js-yaml";
import {
  CodeRabbitConfigSchema,
  CodeRabbitCustomRuleSchema,
  CodeRabbitPathInstructionSchema,
  CodeRabbitSkillAdapter,
} from "./coderabbit-skill-adapter.js";

describe("🐰 CodeRabbitSkillAdapter — Contratos Estritos Zod", () => {
  it("deve validar e aceitar schema de regra customizada válida", () => {
    const validRule = {
      name: "safe-ascii-regex-ranges",
      prompt: "Inspecione expressões regulares procurando faixas de caracteres corrompidas.",
      severity: "critical",
    };
    const parsed = CodeRabbitCustomRuleSchema.parse(validRule);
    assert.equal(parsed.name, "safe-ascii-regex-ranges");
    assert.equal(parsed.severity, "critical");
  });

  it("deve rejeitar regras com campos desconhecidos (strict contract)", () => {
    const invalidRule = {
      name: "invalid-rule",
      prompt: "Regra com campo extra não permitido no schema estrito.",
      unknownField: "hack",
    };
    assert.throws(
      () => CodeRabbitCustomRuleSchema.parse(invalidRule),
      /unrecognized_keys/i,
    );
  });

  it("deve validar instruções por caminho de código", () => {
    const validPath = {
      path: "src/review/**/*.ts",
      instructions: "Verificar contratos estritos Zod e regex sem ranges corrompidos.",
    };
    const parsed = CodeRabbitPathInstructionSchema.parse(validPath);
    assert.equal(parsed.path, "src/review/**/*.ts");
  });

  it("deve validar a configuração completa do CodeRabbit com defaults", () => {
    const adapter = new CodeRabbitSkillAdapter();
    const config = adapter.generateConfig();
    const validated = CodeRabbitConfigSchema.parse(config);

    assert.equal(validated.language, "pt-BR");
    assert.equal(validated.reviews.profile, "assertive");
    assert.equal(validated.reviews.request_changes_workflow, true);
    assert.ok(validated.reviews.custom_rules.length >= 6);
    assert.ok(validated.reviews.path_instructions.length >= 4);
  });
});

describe("🐰 CodeRabbitSkillAdapter — Geração de Regras e Instruções", () => {
  it("deve extrair regras canônicas essenciais baseadas na doutrina Q1/SKI", () => {
    const adapter = new CodeRabbitSkillAdapter();
    const rules = adapter.extractRulesFromSkills();

    const ruleNames = rules.map((r) => r.name);
    assert.ok(ruleNames.includes("strict-contract-zod-boundary"));
    assert.ok(ruleNames.includes("safe-ascii-regex-ranges"));
    assert.ok(ruleNames.includes("circuit-breaker-retry-limit"));
    assert.ok(ruleNames.includes("zero-identity-credential-leakage"));
    assert.ok(ruleNames.includes("deterministic-testing-parity"));
  });

  it("deve mapear regras adicionais quando houver skills especializadas", () => {
    const adapter = new CodeRabbitSkillAdapter();
    const mockSkills: any[] = [
      {
        id: "semgrep-coderabbit",
        name: "Semgrep CodeRabbit",
        domain: "security",
        path: "skills/semgrep/SKILL.md",
        status: "structurally_verified",
        guardrails: { maxAttempts: 3, timeoutMs: 5000, evidenceRequired: true, humanApprovalForWrites: true },
        validation: {},
        modules: [],
      },
    ];

    const rules = adapter.extractRulesFromSkills(mockSkills);
    const ruleNames = rules.map((r) => r.name);
    assert.ok(ruleNames.includes("semgrep-static-security-alignment"));
  });

  it("deve cobrir caminhos vitais do repositório em path_instructions", () => {
    const adapter = new CodeRabbitSkillAdapter();
    const pathInstructions = adapter.generatePathInstructions();
    const paths = pathInstructions.map((p) => p.path);

    assert.ok(paths.some((p) => p.includes("src/review")));
    assert.ok(paths.some((p) => p.includes("src/scraper")));
    assert.ok(paths.some((p) => p.includes("src/skills-registry")));
    assert.ok(paths.some((p) => p.includes("scripts")));
    assert.ok(paths.some((p) => p.includes(".agents/skills")));
  });
});

describe("🐰 CodeRabbitSkillAdapter — Serialização YAML e Sincronização", () => {
  it("deve exportar configuração válida para YAML e ser re-parseável", () => {
    const adapter = new CodeRabbitSkillAdapter();
    const yamlOutput = adapter.exportToYaml();

    assert.ok(yamlOutput.includes("# 🐰 CODERABBIT CONFIGURATION"));
    assert.ok(yamlOutput.includes("language:"));
    assert.ok(yamlOutput.includes("custom_rules:"));

    const parsedBack = yaml.load(yamlOutput) as any;
    assert.equal(parsedBack.language, "pt-BR");
    assert.equal(parsedBack.reviews.profile, "assertive");
    assert.ok(Array.isArray(parsedBack.reviews.custom_rules));
  });

  it("deve sincronizar com arquivo físico em disco com sucesso", () => {
    const testOutputPath = join(process.cwd(), "scratch", "test-coderabbit.yaml");
    const adapter = new CodeRabbitSkillAdapter();

    const result = adapter.syncToFile(testOutputPath);
    assert.equal(result.success, true);
    assert.ok(existsSync(testOutputPath));
    assert.ok(result.rulesCount >= 6);

    // Limpeza de arquivo de teste
    if (existsSync(testOutputPath)) {
      unlinkSync(testOutputPath);
    }
  });

  it("deve gerar prompt do assistente com diretrizes completas", () => {
    const adapter = new CodeRabbitSkillAdapter();
    const prompt = adapter.generateAssistantPrompt();

    assert.ok(prompt.includes("CodeRabbit AI Assistant"));
    assert.ok(prompt.includes("strict-contract-zod-boundary"));
    assert.ok(prompt.includes("safe-ascii-regex-ranges"));
    assert.ok(prompt.includes("Invariantes e Regras Estritas"));
  });
});
