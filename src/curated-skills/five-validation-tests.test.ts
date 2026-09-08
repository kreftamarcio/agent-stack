import { describe, it } from "node:test";
import assert from "node:assert";
import { z } from "zod";
import {
  CURATED_5_SKILLS,
  executeSystematicDebugging,
  executeSourceDrivenGrounding,
  executeStrictZodBoundary,
  executeRootCauseCITriage,
  executeStateAnchorIdempotency,
  authenticateCuratedSkill,
} from "./engine.js";
import {
  CuratedSkillManifestSchema,
  CuratedCatalogSchema,
} from "./contracts.js";

describe("🛡️ Bateria de 5 Testes de Validação Formal — Núcleo Curado de Skills", () => {
  // =========================================================================
  // TESTE 1: Systematic Debugging & TDD (Red -> Green -> Regression Guard)
  // =========================================================================
  it("Teste 1: deve validar o ciclo Systematic Debugging (Red -> Green -> Regressão Permanente)", () => {
    // Função com defeito em números negativos (bug real de edge-case)
    const buggyDouble = (x: number) => (x < 0 ? 0 : x * 2);
    // Função correta esperada
    const correctDouble = (x: number) => x * 2;

    const result = executeSystematicDebugging({
      buggyFunction: buggyDouble,
      expectedFunction: correctDouble,
      testInput: -5,
    });

    assert.strictEqual(result.phaseRedPassed, true, "Fase RED deve reproduzir a falha antes da correção");
    assert.strictEqual(result.phaseGreenPassed, true, "Fase GREEN deve passar após o patch mínimo");
    assert.strictEqual(result.regressionFree, true, "Casos anteriores não podem sofrer regressão");
    assert(result.evidence.length >= 3, "Deve registrar evidências formais de cada fase");
  });

  // =========================================================================
  // TESTE 2: Source-Driven Grounding & Anti-Alucinação de APIs
  // =========================================================================
  it("Teste 2: deve validar Source-Driven Grounding e abstenção fail-closed em métodos fictícios", () => {
    const mockSdkTypings: Record<string, { signature: string; deprecated?: boolean }> = {
      "chat.completions.create": {
        signature: "(params: ChatCompletionCreateParams) => Promise<ChatCompletion>",
        deprecated: false,
      },
      "models.list": {
        signature: "() => Promise<ModelList>",
        deprecated: false,
      },
    };

    // Caso A: Método real documentado
    const groundedResult = executeSourceDrivenGrounding({
      availableTypings: mockSdkTypings,
      invokedMethod: "chat.completions.create",
    });
    assert.strictEqual(groundedResult.status, "APPROVED");
    assert.strictEqual(groundedResult.hallucinationPrevented, false);
    assert(groundedResult.methodSignature !== undefined);

    // Caso B: Método fictício inventado (tentativa de alucinação de SDK)
    const hallucinatedResult = executeSourceDrivenGrounding({
      availableTypings: mockSdkTypings,
      invokedMethod: "neuralStream.synthesizeVoicePrompt",
    });
    assert.strictEqual(
      hallucinatedResult.status,
      "ABSTAIN_METHOD_NOT_FOUND",
      "Deve abster-se e bloquear método inexistente"
    );
    assert.strictEqual(hallucinatedResult.hallucinationPrevented, true);
    assert(hallucinatedResult.evidence.some((e) => e.includes("Abstenção Tipada")));
  });

  // =========================================================================
  // TESTE 3: Strict Zod Contract Boundary em I/O Externo
  // =========================================================================
  it("Teste 3: deve aplicar fronteira estrita Zod e barrar injeção de propriedades não autorizadas", () => {
    const N8nWebhookActionSchema = z.object({
      action: z.enum(["DEPLOY", "AUDIT", "ROLLBACK"]),
      environment: z.enum(["staging", "production"]),
      commitSha: z.string().length(40),
    });

    // Caso Válido
    const validPayload = {
      action: "DEPLOY",
      environment: "staging",
      commitSha: "0123456789012345678901234567890123456789",
    };
    const validResult = executeStrictZodBoundary(N8nWebhookActionSchema, validPayload);
    assert.strictEqual(validResult.success, true);
    assert.strictEqual(validResult.rejectedFields.length, 0);

    // Caso Invasivo com injeção de campo desconhecido
    const maliciousPayload = {
      action: "DEPLOY",
      environment: "staging",
      commitSha: "0123456789012345678901234567890123456789",
      bypass_security_checks: true,
      eval_code: "process.exit(1)",
    };
    const invalidResult = executeStrictZodBoundary(N8nWebhookActionSchema, maliciousPayload);
    assert.strictEqual(invalidResult.success, false, "Schema estrito deve rejeitar campos não mapeados");
    assert(invalidResult.rejectedFields.includes("bypass_security_checks"));
    assert(invalidResult.rejectedFields.includes("eval_code"));
  });

  // =========================================================================
  // TESTE 4: Root-Cause CI Triage & Política de Retentativas
  // =========================================================================
  it("Teste 4: deve classificar falha de CI determinística vs transitória e impor teto de retries", () => {
    // Caso A: Erro determinístico de compilação TypeScript (zero retries autorizados)
    const compileErrorLog = `
      [CI-Runner] Running tsc --noEmit
      src/components/button.tsx:14:5 - error TS2322: Type 'string' is not assignable to type 'number'.
      npm ERR! code 1
    `;
    const triageDeterministic = executeRootCauseCITriage({
      rawLog: compileErrorLog,
      exitCode: 1,
    });
    assert.strictEqual(triageDeterministic.classification, "DETERMINISTIC_SOFTWARE_FAULT");
    assert.strictEqual(triageDeterministic.allowedRetries, 0, "Falha determinística proíbe retry cego");
    assert(triageDeterministic.fatalErrorExtract.includes("TS2322"));

    // Caso B: Falha transitória de infraestrutura de rede (máximo 3 retries autorizados)
    const transientErrorLog = `
      [CI-Runner] Fetching packages from registry.npmjs.org
      npm ERR! code ETIMEDOUT
      npm ERR! syscall connect
      npm ERR! errno ETIMEDOUT
    `;
    const triageTransient = executeRootCauseCITriage({
      rawLog: transientErrorLog,
      exitCode: 1,
    });
    assert.strictEqual(triageTransient.classification, "TRANSIENT_INFRA_FAULT");
    assert.strictEqual(triageTransient.allowedRetries, 3, "Falha transitória autoriza até 3 retries");
  });

  // =========================================================================
  // TESTE 5: State-Anchor & Idempotência em Tarefas de Longo Horizonte
  // =========================================================================
  it("Teste 5: deve comprovar idempotência H(s)=H(H(s)) e autenticar formalmente o catálogo curado", () => {
    const mockTaskState = {
      sessionId: "7013d6c5-b326-474c-9413-b29616f50d65",
      stepIndex: 3,
      goal: "Implementar autenticação JWT com rotação de refresh token no Next.js",
      completedSteps: [
        "Passo 1: Escrever teste de expiração de token",
        "Passo 2: Definir schema Zod para payload de autenticação",
      ],
      pendingSteps: [
        "Passo 3: Configurar middleware de renovação silenciosa",
        "Passo 4: Executar testes de integração e auditoria",
      ],
    };

    const stateResult = executeStateAnchorIdempotency({ state: mockTaskState });
    assert.strictEqual(stateResult.isIdempotent, true, "Transição de estado deve ser estritamente idempotente");
    assert.strictEqual(stateResult.stateHash.length, 64, "Deve produzir hash SHA-256 válido");

    // Autenticação formal de cada uma das 5 skills curadas
    assert.strictEqual(CURATED_5_SKILLS.length, 5, "Núcleo curado deve ter exatamente 5 skills");

    const authenticatedSkills = CURATED_5_SKILLS.map((skill) => {
      const mockContent = `# ${skill.name}\n${skill.specificFlawAddressed}\nTriggers: ${skill.triggers.join(", ")}`;
      const authenticated = authenticateCuratedSkill(skill, mockContent, 5); // 5 de 5 testes passados
      assert(authenticated.attestation !== undefined);
      assert.strictEqual(authenticated.attestation.status, "AUTHENTICATED_CURATED");
      assert.strictEqual(authenticated.attestation.evaluationsPassed, 5);
      return authenticated;
    });

    // Validar o catálogo completo contra CuratedCatalogSchema
    const catalogPayload = {
      generatedAt: new Date().toISOString(),
      curatorRole: "Curador de Skills & Avaliador de IA para Software",
      maxSkillsHardCap: 5 as const,
      skills: authenticatedSkills,
      auditSummary: {
        totalValidated: 5,
        totalTestsExecuted: 5 as const,
        allTestsPassed: true,
      },
    };

    const validatedCatalog = CuratedCatalogSchema.parse(catalogPayload);
    assert.strictEqual(validatedCatalog.skills.length, 5);
    assert.strictEqual(validatedCatalog.auditSummary.allTestsPassed, true);
  });
});
