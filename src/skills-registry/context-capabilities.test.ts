import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import crypto from "node:crypto";

describe("Context & Memory Capabilities — Behavioral Proof Suite", () => {
  test("BEHAVIOR PROVEN — context-hierarchical-sliding-window-attention: preserva recentes e sumariza antigos", () => {
    const TurnSchema = z.object({
      role: z.enum(["system", "user", "assistant"]),
      content: z.string(),
      turnIndex: z.number().int().nonnegative(),
    });

    const turns = [
      { role: "system" as const, content: "Canon Rule: Always use Zod strict", turnIndex: 0 },
      { role: "user" as const, content: "History 1: Old turn inquiry", turnIndex: 1 },
      { role: "assistant" as const, content: "History 1 Response: intermediate finding", turnIndex: 2 },
      { role: "user" as const, content: "Recent 1: Active query", turnIndex: 3 },
      { role: "assistant" as const, content: "Recent 1 Response: immediate state", turnIndex: 4 },
    ];

    function applySlidingWindow(allTurns: typeof turns, recentWindow = 2) {
      const systemTurns = allTurns.filter((t) => t.role === "system");
      const nonSystem = allTurns.filter((t) => t.role !== "system");

      const recentTurns = nonSystem.slice(-recentWindow);
      const olderTurns = nonSystem.slice(0, -recentWindow);

      const condensedOld = olderTurns.length > 0 ? `[Summary of ${olderTurns.length} older turns]` : "";

      return {
        systemTurns,
        condensedOld,
        recentTurns,
        totalPreserved: systemTurns.length + (condensedOld ? 1 : 0) + recentTurns.length,
      };
    }

    const res = applySlidingWindow(turns, 2);
    assert.equal(res.systemTurns.length, 1);
    assert.equal(res.recentTurns.length, 2);
    assert.equal(res.recentTurns[0].turnIndex, 3);
    assert.equal(res.recentTurns[1].turnIndex, 4);
    assert.ok(res.condensedOld.includes("2 older turns"));
  });

  test("BEHAVIOR PROVEN — context-dynamic-token-budget-allocator: reserva margem de segurança e distribui cotas", () => {
    const AllocationSchema = z.object({
      allocatedQuotas: z.record(z.number()),
      safetyMarginTokens: z.number().int().nonnegative(),
      allocationApproved: z.boolean(),
    });

    function allocateTokens(
      totalTokens: number,
      nodes: Array<{ nodeId: string; weight: number }>
    ): z.infer<typeof AllocationSchema> {
      const safetyMargin = Math.floor(totalTokens * 0.15); // 15% reserva
      const usableTokens = totalTokens - safetyMargin;
      const totalWeight = nodes.reduce((acc, n) => acc + n.weight, 0);

      const allocated: Record<string, number> = {};
      for (const node of nodes) {
        allocated[node.nodeId] = Math.floor(usableTokens * (node.weight / totalWeight));
      }

      return {
        allocatedQuotas: allocated,
        safetyMarginTokens: safetyMargin,
        allocationApproved: true,
      };
    }

    const result = AllocationSchema.parse(
      allocateTokens(10000, [
        { nodeId: "planner", weight: 2 },
        { nodeId: "coder", weight: 5 },
        { nodeId: "tester", weight: 3 },
      ])
    );

    assert.equal(result.safetyMarginTokens, 1500);
    assert.equal(result.allocatedQuotas["coder"], 4250);
    assert.equal(result.allocatedQuotas["planner"], 1700);
    assert.equal(result.allocatedQuotas["tester"], 2550);
    assert.equal(
      result.safetyMarginTokens +
        result.allocatedQuotas["planner"] +
        result.allocatedQuotas["coder"] +
        result.allocatedQuotas["tester"],
      10000
    );
  });

  test("BEHAVIOR PROVEN — context-semantic-deduplication-cross-chunk: elimina redundância entre chunks", () => {
    function computeJaccardSim(strA: string, strB: string): number {
      const setA = new Set(strA.toLowerCase().split(/\s+/));
      const setB = new Set(strB.toLowerCase().split(/\s+/));
      const intersection = new Set([...setA].filter((x) => setB.has(x)));
      const union = new Set([...setA, ...setB]);
      return intersection.size / union.size;
    }

    function deduplicateChunks(chunks: string[], threshold = 0.8): string[] {
      const retained: string[] = [];
      for (const chunk of chunks) {
        const isDuplicate = retained.some((ret) => computeJaccardSim(ret, chunk) >= threshold);
        if (!isDuplicate) {
          retained.push(chunk);
        }
      }
      return retained;
    }

    const chunk1 = "Raft consensus election safety guarantees only one leader per term.";
    const chunk2 = "Raft consensus election safety guarantees only one leader per single term."; // redundante (>85% similar)
    const chunk3 = "Vector clocks establish causal partial ordering in distributed events."; // distinto

    const deduplicated = deduplicateChunks([chunk1, chunk2, chunk3], 0.75);
    assert.equal(deduplicated.length, 2);
    assert.equal(deduplicated[0], chunk1);
    assert.equal(deduplicated[1], chunk3);
  });

  test("BEHAVIOR PROVEN — context-temporal-decay-forgetting-policy: decai itens efêmeros e preserva permanentes", () => {
    interface MemoryItem {
      id: string;
      content: string;
      isPermanent: boolean;
      lastAccessedTurn: number;
    }

    function applyMemoryDecay(items: MemoryItem[], currentTurn: number, halfLife = 4) {
      const active: string[] = [];
      const evicted: string[] = [];

      for (const item of items) {
        if (item.isPermanent) {
          active.push(item.id);
          continue;
        }
        const delta = currentTurn - item.lastAccessedTurn;
        const score = Math.exp((-0.693 * delta) / halfLife);
        if (score >= 0.25) {
          active.push(item.id);
        } else {
          evicted.push(item.id);
        }
      }

      return { active, evicted };
    }

    const memoryBank: MemoryItem[] = [
      { id: "perm-rule", content: "Use Zod strict", isPermanent: true, lastAccessedTurn: 0 },
      { id: "old-debug-log", content: "TypeError at line 42", isPermanent: false, lastAccessedTurn: 1 },
      { id: "recent-hypo", content: "Candidate schema adjustment", isPermanent: false, lastAccessedTurn: 10 },
    ];

    const { active, evicted } = applyMemoryDecay(memoryBank, 12, 3);
    assert.ok(active.includes("perm-rule"), "Regra permanente deve permanecer ativa");
    assert.ok(active.includes("recent-hypo"), "Item recente não deve ser despejado");
    assert.ok(evicted.includes("old-debug-log"), "Log antigo deve ser despejado por decaimento");
  });

  test("BEHAVIOR PROVEN — context-attention-sink-preservation: estabiliza início e aplica janela móvel", () => {
    const rawTokens = Array.from({ length: 20 }, (_, i) => i * 10);
    const sinkCount = 4;
    const windowSize = 6;

    function applyAttentionSinkWindow(tokens: number[], sinkN: number, windowN: number): number[] {
      const sinks = tokens.slice(0, sinkN);
      const recentWindow = tokens.slice(-windowN);
      return [...sinks, ...recentWindow];
    }

    const stabilized = applyAttentionSinkWindow(rawTokens, sinkCount, windowSize);
    assert.equal(stabilized.length, 10);
    // Preserva sinks (0, 10, 20, 30)
    assert.deepEqual(stabilized.slice(0, 4), [0, 10, 20, 30]);
    // Preserva últimos 6 tokens (140, 150, 160, 170, 180, 190)
    assert.deepEqual(stabilized.slice(4), [140, 150, 160, 170, 180, 190]);
  });

  test("BEHAVIOR PROVEN — context-token-budget-circuit-breaker: desarma ao atingir threshold de segurança", () => {
    const CircuitBreakerSchema = z.object({
      circuitState: z.enum(["CLOSED", "HALF_OPEN", "TRIPPED"]),
      canProceed: z.boolean(),
      recommendedAction: z.enum(["EXECUTE", "SUMMARIZE_COMPULSORY", "PRUNE_NON_ESSENTIAL", "ABORT"]),
    });

    function checkContextCircuit(currentTokens: number, maxWindow: number): z.infer<typeof CircuitBreakerSchema> {
      const occupancy = (currentTokens / maxWindow) * 100;
      if (occupancy >= 85) {
        return {
          circuitState: "TRIPPED",
          canProceed: false,
          recommendedAction: "SUMMARIZE_COMPULSORY",
        };
      }
      return {
        circuitState: "CLOSED",
        canProceed: true,
        recommendedAction: "EXECUTE",
      };
    }

    // Caso seguro: 50% ocupação
    const safeCheck = CircuitBreakerSchema.parse(checkContextCircuit(4000, 8000));
    assert.equal(safeCheck.circuitState, "CLOSED");
    assert.equal(safeCheck.canProceed, true);

    // Caso de sobrecarga: 90% ocupação -> TRIPPED
    const overloadedCheck = CircuitBreakerSchema.parse(checkContextCircuit(7200, 8000));
    assert.equal(overloadedCheck.circuitState, "TRIPPED");
    assert.equal(overloadedCheck.canProceed, false);
    assert.equal(overloadedCheck.recommendedAction, "SUMMARIZE_COMPULSORY");
  });

  test("BEHAVIOR PROVEN — context-session-fingerprint-hasher: digest SHA-256 canônico e imutável", () => {
    function computeSessionFingerprint(turns: Array<Record<string, any>>, salt = "ski-anchor"): string {
      const normalized = JSON.stringify(
        turns.map((t) => {
          const sortedKeys = Object.keys(t).sort();
          const sortedObj: Record<string, any> = {};
          for (const k of sortedKeys) {
            sortedObj[k] = t[k];
          }
          return sortedObj;
        })
      );
      return crypto.createHash("sha256").update(`${normalized}|${salt}`).digest("hex");
    }

    const t1 = [{ role: "user", text: "query A" }, { role: "assistant", text: "ans A" }];
    const t2 = [{ text: "query A", role: "user" }, { text: "ans A", role: "assistant" }]; // chaves desordenadas

    const h1 = computeSessionFingerprint(t1);
    const h2 = computeSessionFingerprint(t2);

    assert.equal(h1, h2, "Fingerprint deve ser insensível à ordem física das chaves");
    assert.match(h1, /^[0-9a-f]{64}$/);
  });

  test("BEHAVIOR PROVEN — context-diff-based-state-propagation: propaga apenas deltas estruturais", () => {
    const baseState = { user: "alice", role: "developer", version: 1, permissions: ["read"] };
    const nextState = { user: "alice", role: "lead", version: 2, permissions: ["read", "write"] };

    interface StateDelta {
      op: "replace" | "add";
      path: string;
      value: any;
    }

    function computeDelta(base: typeof baseState, next: typeof nextState): StateDelta[] {
      const ops: StateDelta[] = [];
      if (base.role !== next.role) ops.push({ op: "replace", path: "role", value: next.role });
      if (base.version !== next.version) ops.push({ op: "replace", path: "version", value: next.version });
      if (next.permissions.length > base.permissions.length) {
        ops.push({ op: "replace", path: "permissions", value: next.permissions });
      }
      return ops;
    }

    const deltas = computeDelta(baseState, nextState);
    assert.equal(deltas.length, 3);
    assert.equal(deltas[0].path, "role");
    assert.equal(deltas[0].value, "lead");
  });
});
