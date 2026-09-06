import { describe, it } from "node:test";
import assert from "node:assert";
import { AgentStateSchema, GraphNodeContractSchema } from "./index.js";

describe("Q1 Agent Stack — Core Contracts & Schemas", () => {
  it("deve validar um AgentState válido em conformidade com o schema", () => {
    const validState = {
      agentId: "123e4567-e89b-12d3-a456-426614174000",
      sessionId: "session-001",
      status: "executing",
      currentStep: 1,
      maxAttempts: 3,
      metadata: { task: "autonomous-consolidation" },
      timestamp: new Date().toISOString(),
    };

    const parsed = AgentStateSchema.safeParse(validState);
    assert.strictEqual(parsed.success, true);
  });

  it("deve rejeitar AgentState com status inválido", () => {
    const invalidState = {
      agentId: "123e4567-e89b-12d3-a456-426614174000",
      sessionId: "session-001",
      status: "unknown_status",
    };

    const parsed = AgentStateSchema.safeParse(invalidState);
    assert.strictEqual(parsed.success, false);
  });

  it("deve rejeitar AgentState com maxAttempts acima do teto estrito de 3", () => {
    const invalidState = {
      agentId: "123e4567-e89b-12d3-a456-426614174000",
      sessionId: "session-001",
      status: "executing",
      maxAttempts: 4,
    };

    const parsed = AgentStateSchema.safeParse(invalidState);
    assert.strictEqual(parsed.success, false);
  });

  it("deve validar contratos de nós do grafo (GraphNodeContract)", () => {
    const validNode = {
      nodeId: "rag-graph-retriever",
      domain: "rag",
      isIdempotent: true,
      timeoutMs: 15000,
      retryBackoffMs: 500,
    };

    const parsed = GraphNodeContractSchema.safeParse(validNode);
    assert.strictEqual(parsed.success, true);
  });
});
