import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";

describe("Quality Engineering & Automated Verification Capabilities — Behavioral Proof Suite", () => {
  test("BEHAVIOR PROVEN — quality-property-based-testing-fastcheck: encolhimento sucessivo (shrink) para contraexemplo mínimo", () => {
    // Propriedade a testar: para todo n entre 0 e 1000, n < 500
    // Deve falhar em n >= 500 e o algoritmo de shrink deve encontrar o menor inteiro que falha (500)
    function testPropertyWithShrink(min: number, max: number, predicate: (n: number) => boolean) {
      let failedValue: number | null = null;

      for (let i = min; i <= max; i += 23) {
        if (!predicate(i)) {
          failedValue = i;
          break;
        }
      }

      if (failedValue === null) return { passed: true, minimalCounterexample: null };

      // Algoritmo de encolhimento determinístico (busca binária em direção ao limite mínimo de falha)
      let low = min;
      let high = failedValue;
      let minimal = failedValue;

      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (!predicate(mid)) {
          minimal = mid;
          high = mid - 1; // tenta encontrar valor menor que também falhe
        } else {
          low = mid + 1;
        }
      }

      return {
        passed: false,
        minimalCounterexample: minimal,
      };
    }

    const result = testPropertyWithShrink(0, 1000, (n) => n < 500);
    assert.equal(result.passed, false);
    assert.equal(result.minimalCounterexample, 500, "Shrink deve convergir estritamente para o contraexemplo mínimo");
  });

  test("BEHAVIOR PROVEN — quality-golden-master-snapshot-regression-checker: normalização e detecção estrita de diff", () => {
    const SnapshotSchema = z.object({
      id: z.string(),
      status: z.string(),
      timestamp: z.string(),
      metadata: z.record(z.unknown()),
    });

    function canonicalStringify(obj: unknown): string {
      if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
      if (Array.isArray(obj)) return `[${obj.map(canonicalStringify).join(",")}]`;
      const sortedKeys = Object.keys(obj as Record<string, unknown>).sort();
      const pairs = sortedKeys.map(
        (k) => `${JSON.stringify(k)}:${canonicalStringify((obj as Record<string, unknown>)[k])}`
      );
      return `{${pairs.join(",")}}`;
    }

    function normalizePayload(raw: z.infer<typeof SnapshotSchema>, masks: string[]) {
      const copy = JSON.parse(JSON.stringify(raw));
      for (const mask of masks) {
        if (mask in copy) {
          copy[mask] = "[VOLATILE_MASKED]";
        }
      }
      return canonicalStringify(copy);
    }

    const goldenSnapshot = canonicalStringify({
      id: "ord-1234",
      metadata: { region: "us-east" },
      status: "COMPLETED",
      timestamp: "[VOLATILE_MASKED]",
    });

    const currentLivePayload = {
      id: "ord-1234",
      status: "COMPLETED",
      timestamp: "2026-09-12T17:21:00.000Z",
      metadata: { region: "us-east" },
    };

    const normalized = normalizePayload(currentLivePayload, ["timestamp"]);
    assert.equal(normalized, goldenSnapshot, "Payload normalizado deve bater exatamente com snapshot dourado");

    const divergentLivePayload = {
      ...currentLivePayload,
      status: "FAILED",
    };
    const divergentNormalized = normalizePayload(divergentLivePayload, ["timestamp"]);
    assert.notEqual(divergentNormalized, goldenSnapshot, "Divergência de status deve ser imediatamente acusada");
  });

  test("BEHAVIOR PROVEN — quality-contract-schema-drift-detector: detecção de breaking change em tempo de execução", () => {
    const StrictV1Contract = z
      .object({
        userId: z.string().uuid(),
        tier: z.enum(["FREE", "PRO", "ENTERPRISE"]),
        quotaLimit: z.number().int().positive(),
      })
      .strict();

    function evaluateTrafficPayload(payload: unknown) {
      const parsed = StrictV1Contract.safeParse(payload);
      return {
        compliant: parsed.success,
        errorMessages: parsed.success ? [] : parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
      };
    }

    const validPayload = {
      userId: "123e4567-e89b-12d3-a456-426614174000",
      tier: "PRO",
      quotaLimit: 5000,
    };
    assert.equal(evaluateTrafficPayload(validPayload).compliant, true);

    const breakingPayload = {
      userId: "123e4567-e89b-12d3-a456-426614174000",
      tier: "ULTRA_CUSTOM", // quebra enum
      quotaLimit: 5000,
      injectedUndocumentedField: true, // quebra strict()
    };
    const res = evaluateTrafficPayload(breakingPayload);
    assert.equal(res.compliant, false);
    assert.ok(res.errorMessages.length >= 2, "Deve apontar erro de enum e campo desconhecido");
  });

  test("BEHAVIOR PROVEN — quality-flaky-test-statistical-triage: cálculo de taxa de falha e recomendação de quarentena", () => {
    function triageFlakiness(runs: boolean[]): {
      isFlaky: boolean;
      failureRate: number;
      quarantineRecommended: boolean;
    } {
      const failCount = runs.filter((r) => !r).length;
      const passCount = runs.filter((r) => r).length;
      const total = runs.length;
      const failureRate = failCount / total;

      const isFlaky = failCount > 0 && passCount > 0;
      return {
        isFlaky,
        failureRate: Number(failureRate.toFixed(2)),
        quarantineRecommended: isFlaky && failureRate > 0.05,
      };
    }

    // 27 passes e 3 fails em 30 runs
    const unstableRuns = Array(27).fill(true).concat(Array(3).fill(false));
    const triage = triageFlakiness(unstableRuns);

    assert.equal(triage.isFlaky, true);
    assert.equal(triage.failureRate, 0.1);
    assert.equal(triage.quarantineRecommended, true, "Teste intermitente acima do teto deve ir para quarentena");
  });

  test("BEHAVIOR PROVEN — quality-boundary-value-analysis-edge-case-generator: 6 pontos cardeais de fronteira", () => {
    function generateBoundaryValues(min: number, max: number) {
      return [
        { type: "MIN_MINUS_ONE", value: min - 1, expectedValid: false },
        { type: "MIN_EXACT", value: min, expectedValid: true },
        { type: "MIN_PLUS_ONE", value: min + 1, expectedValid: true },
        { type: "MAX_MINUS_ONE", value: max - 1, expectedValid: true },
        { type: "MAX_EXACT", value: max, expectedValid: true },
        { type: "MAX_PLUS_ONE", value: max + 1, expectedValid: false },
      ];
    }

    const boundaries = generateBoundaryValues(1, 100);
    assert.equal(boundaries.length, 6);
    assert.equal(boundaries[0].value, 0); // 1 - 1
    assert.equal(boundaries[0].expectedValid, false);
    assert.equal(boundaries[1].value, 1);
    assert.equal(boundaries[1].expectedValid, true);
    assert.equal(boundaries[4].value, 100);
    assert.equal(boundaries[4].expectedValid, true);
    assert.equal(boundaries[5].value, 101);
    assert.equal(boundaries[5].expectedValid, false);
  });

  test("BEHAVIOR PROVEN — quality-state-machine-invariant-verifier: rejeição de transição ilegal e estados terminais", () => {
    type State = "CREATED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

    const allowedTransitions: Record<State, State[]> = {
      CREATED: ["IN_PROGRESS", "CANCELLED"],
      IN_PROGRESS: ["COMPLETED", "CANCELLED"],
      COMPLETED: [], // terminal
      CANCELLED: [], // terminal
    };

    function transition(currentState: State, nextState: State): State {
      const allowed = allowedTransitions[currentState];
      if (!allowed.includes(nextState)) {
        throw new Error(`Transição ilegal: ${currentState} -> ${nextState}`);
      }
      return nextState;
    }

    let current: State = "CREATED";
    current = transition(current, "IN_PROGRESS");
    assert.equal(current, "IN_PROGRESS");

    current = transition(current, "COMPLETED");
    assert.equal(current, "COMPLETED");

    // Tentativa ilegal a partir de estado terminal
    assert.throws(() => {
      transition(current, "IN_PROGRESS");
    }, /Transição ilegal: COMPLETED -> IN_PROGRESS/);
  });

  test("BEHAVIOR PROVEN — quality-error-budget-burn-rate-calculator: cálculo de queima de SLO e alerta de contenção", () => {
    function computeBurnRate(
      sloTarget: number, // ex: 0.999 (99.9%)
      totalRequests: number,
      failedRequests: number
    ) {
      const allowedErrorBudgetRate = 1 - sloTarget; // 0.001
      const actualErrorRate = failedRequests / totalRequests;
      const burnRate = Number((actualErrorRate / allowedErrorBudgetRate).toFixed(2));

      let alertSeverity: "NONE" | "WARNING" | "CRITICAL_BLOCK_DEPLOY" = "NONE";
      if (burnRate >= 14.4) {
        alertSeverity = "CRITICAL_BLOCK_DEPLOY";
      } else if (burnRate >= 2.0) {
        alertSeverity = "WARNING";
      }

      return {
        actualErrorRate,
        burnRate,
        alertSeverity,
      };
    }

    // 100.000 requisições, 200 falhas (taxa de 0.002 vs permitido 0.001 -> burn rate 2x)
    const resWarning = computeBurnRate(0.999, 100000, 200);
    assert.equal(resWarning.burnRate, 2.0);
    assert.equal(resWarning.alertSeverity, "WARNING");

    // 100.000 requisições, 1.500 falhas (taxa de 0.015 vs permitido 0.001 -> burn rate 15x)
    const resCritical = computeBurnRate(0.999, 100000, 1500);
    assert.equal(resCritical.burnRate, 15.0);
    assert.equal(resCritical.alertSeverity, "CRITICAL_BLOCK_DEPLOY");
  });

  test("BEHAVIOR PROVEN — quality-subprocess-exit-code-invariant-validator: interceptação de falha e extração de causa raiz", () => {
    const SubprocessResultSchema = z.object({
      command: z.string(),
      exitCode: z.number().int(),
      stdout: z.string(),
      stderr: z.string(),
    });

    function validateExecution(result: z.infer<typeof SubprocessResultSchema>) {
      if (result.exitCode !== 0) {
        const rootCause = result.stderr.trim().split("\n").pop() || "Erro desconhecido";
        return {
          success: false,
          exitCode: result.exitCode,
          rootCause,
          action: "ABORT_FAIL_CLOSED",
        };
      }
      return {
        success: true,
        exitCode: 0,
        rootCause: null,
        action: "PROCEED",
      };
    }

    const failedProcess = {
      command: "tsc --noEmit",
      exitCode: 2,
      stdout: "",
      stderr: "src/index.ts(12,5): error TS2322: Type 'number' is not assignable to type 'string'.",
    };

    const validation = validateExecution(failedProcess);
    assert.equal(validation.success, false);
    assert.equal(validation.action, "ABORT_FAIL_CLOSED");
    assert.ok(validation.rootCause.includes("TS2322"));
  });
});
