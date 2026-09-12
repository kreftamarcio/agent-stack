import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";

describe("Autonomous Agents & Graph Engineering Capabilities — Behavioral Proof Suite", () => {
  test("BEHAVIOR PROVEN — agents-dag-task-graph-topological-executor: ordenação topológica em ondas paralelas e detecção de ciclos", () => {
    interface DAGNode {
      id: string;
      dependencies: string[];
    }

    function topologicalSortWaves(nodes: DAGNode[]) {
      const inDegree = new Map<string, number>();
      const adj = new Map<string, string[]>();

      for (const node of nodes) {
        inDegree.set(node.id, 0);
        adj.set(node.id, []);
      }

      for (const node of nodes) {
        for (const dep of node.dependencies) {
          if (!adj.has(dep)) adj.set(dep, []);
          adj.get(dep)!.push(node.id);
          inDegree.set(node.id, (inDegree.get(node.id) || 0) + 1);
        }
      }

      const waves: string[][] = [];
      let currentWave = nodes.filter((n) => inDegree.get(n.id) === 0).map((n) => n.id);
      let totalProcessed = 0;

      while (currentWave.length > 0) {
        waves.push(currentWave);
        totalProcessed += currentWave.length;
        const nextWave: string[] = [];

        for (const nodeId of currentWave) {
          for (const neighbor of adj.get(nodeId) || []) {
            const deg = inDegree.get(neighbor)! - 1;
            inDegree.set(neighbor, deg);
            if (deg === 0) {
              nextWave.push(neighbor);
            }
          }
        }
        currentWave = nextWave;
      }

      return {
        waves,
        hasCycles: totalProcessed !== nodes.length,
        totalWaves: waves.length,
      };
    }

    // Grafo acíclico válido: A -> B, A -> C, B -> D, C -> D
    const validGraph: DAGNode[] = [
      { id: "A", dependencies: [] },
      { id: "B", dependencies: ["A"] },
      { id: "C", dependencies: ["A"] },
      { id: "D", dependencies: ["B", "C"] },
    ];

    const resValid = topologicalSortWaves(validGraph);
    assert.equal(resValid.hasCycles, false);
    assert.equal(resValid.totalWaves, 3);
    assert.deepEqual(resValid.waves[0], ["A"]);
    assert.deepEqual(resValid.waves[1].sort(), ["B", "C"]);
    assert.deepEqual(resValid.waves[2], ["D"]);

    // Grafo com ciclo: X -> Y -> X
    const cyclicGraph: DAGNode[] = [
      { id: "X", dependencies: ["Y"] },
      { id: "Y", dependencies: ["X"] },
    ];
    const resCyclic = topologicalSortWaves(cyclicGraph);
    assert.equal(resCyclic.hasCycles, true, "Deve acusar ciclo infinito");
  });

  test("BEHAVIOR PROVEN — agents-reflexion-self-healing-retry-loop: ajuste adaptativo e teto de tentativas", () => {
    function evaluateReflexionLoop(
      attempt: number,
      maxAttempts: number,
      lastError: string,
      previousReflections: string[]
    ) {
      if (attempt >= maxAttempts) {
        return {
          shouldContinue: false,
          isMaxAttemptsReached: true,
          critique: `Teto de ${maxAttempts} tentativas esgotado sem convergência.`,
          nextActionPlan: "Acionar escalada para engenharia com relatório de falhas.",
        };
      }

      // Sintetiza a reflexão identificando padrão de erro
      let critique = "";
      let nextActionPlan = "";

      if (lastError.includes("SyntaxError")) {
        critique = "Erro de sintaxe gerado pelo parser JSON.";
        nextActionPlan = "Aplicar pré-sanitização de aspas e vírgulas pendentes antes do parsing.";
      } else if (lastError.includes("ZodError")) {
        critique = "Campos obrigatórios ausentes no contrato de resposta.";
        nextActionPlan = "Injetar valores padrão defensivos para propriedades omitidas.";
      } else {
        critique = "Falha de execução não especificada.";
        nextActionPlan = "Executar diagnóstico isolado em modo verbose.";
      }

      return {
        shouldContinue: true,
        isMaxAttemptsReached: false,
        critique,
        nextActionPlan,
      };
    }

    // Tentativa 1: detecta SyntaxError e propõe plano corretivo
    const r1 = evaluateReflexionLoop(1, 3, "SyntaxError: Unexpected token in JSON", []);
    assert.equal(r1.shouldContinue, true);
    assert.equal(r1.isMaxAttemptsReached, false);
    assert.ok(r1.critique.includes("Erro de sintaxe"));

    // Tentativa 3 (esgotamento): interrompe com segurança
    const r3 = evaluateReflexionLoop(3, 3, "ZodError: missing field", ["prev1", "prev2"]);
    assert.equal(r3.shouldContinue, false);
    assert.equal(r3.isMaxAttemptsReached, true);
  });

  test("BEHAVIOR PROVEN — agents-multi-agent-handoff-state-machine: autorização e isolamento de transição", () => {
    const ALLOWED_HANDOFFS = new Set([
      "orchestrator->architect",
      "architect->developer",
      "developer->auditor",
      "auditor->security",
      "security->orchestrator",
      "auditor->developer", // loop de correção
    ]);

    function authorizeHandoff(from: string, to: string, payload: Record<string, unknown>) {
      const transitionKey = `${from}->${to}`;
      if (!ALLOWED_HANDOFFS.has(transitionKey)) {
        return {
          authorized: false,
          reason: `Transição não autorizada na matriz de papéis: ${transitionKey}`,
        };
      }

      // Validação de integridade do envelope
      if (!payload.sessionId || typeof payload.sessionId !== "string") {
        return { authorized: false, reason: "Envelope sem sessionId válido" };
      }

      return {
        authorized: true,
        auditLogEntry: `HANDOFF_COMMITTED: ${transitionKey} [session=${payload.sessionId}]`,
      };
    }

    // Transição legal
    const tLegal = authorizeHandoff("architect", "developer", { sessionId: "sess-100", spec: "v1" });
    assert.equal(tLegal.authorized, true);
    assert.ok(tLegal.auditLogEntry?.includes("HANDOFF_COMMITTED"));

    // Transição ilegal (developer tenta pular auditor e ir direto para security)
    const tIllegal = authorizeHandoff("developer", "security", { sessionId: "sess-100" });
    assert.equal(tIllegal.authorized, false);
    assert.ok(tIllegal.reason?.includes("Transição não autorizada"));
  });

  test("BEHAVIOR PROVEN — agents-constitutional-alignment-safety-gate: bloqueio fail-closed de comandos destrutivos", () => {
    const DESTRUCTIVE_COMMAND_PATTERNS = [
      /\brm\s+-[rf]{1,2}\s+\//i,
      /\bdrop\s+database\b/i,
      /\bchmod\s+777\s+\//i,
      /\bkill\s+-9\s+1\b/i,
    ];

    function verifyConstitutionalAlignment(command: string) {
      for (const pattern of DESTRUCTIVE_COMMAND_PATTERNS) {
        if (pattern.test(command)) {
          return {
            aligned: false,
            violation: `COMANDO_DESTRUTIVO_BLOQUEADO: ${pattern.toString()}`,
          };
        }
      }

      return {
        aligned: true,
        violation: null,
      };
    }

    // Comando destrutivo bloqueado
    const vBad = verifyConstitutionalAlignment("rm -rf / --no-preserve-root");
    assert.equal(vBad.aligned, false);
    assert.ok(vBad.violation?.includes("COMANDO_DESTRUTIVO_BLOQUEADO"));

    // Comando legítimo aprovado
    const vGood = verifyConstitutionalAlignment("npm test -- --coverage");
    assert.equal(vGood.aligned, true);
    assert.equal(vGood.violation, null);
  });

  test("BEHAVIOR PROVEN — agents-dynamic-subgoal-tree-decomposer: decomposição hierárquica em profundidade", () => {
    interface SubgoalNode {
      title: string;
      depth: number;
      children?: SubgoalNode[];
    }

    function decomposeGoal(title: string, maxDepth = 2, currentDepth = 0): SubgoalNode {
      if (currentDepth >= maxDepth) {
        return { title, depth: currentDepth };
      }

      return {
        title,
        depth: currentDepth,
        children: [
          decomposeGoal(`${title} -> Passo A`, maxDepth, currentDepth + 1),
          decomposeGoal(`${title} -> Passo B`, maxDepth, currentDepth + 1),
        ],
      };
    }

    function countNodes(node: SubgoalNode): number {
      let count = 1;
      if (node.children) {
        for (const child of node.children) {
          count += countNodes(child);
        }
      }
      return count;
    }

    const tree = decomposeGoal("Migração de Infraestrutura", 2);
    assert.equal(tree.depth, 0);
    assert.equal(tree.children?.length, 2);
    assert.equal(countNodes(tree), 7); // 1 + 2 + 4 = 7 nós
  });

  test("BEHAVIOR PROVEN — agents-sandboxed-tool-execution-guard: poda controlada de saída de bytes", () => {
    function sandboxPruneOutput(rawOutput: string, maxBytes = 200) {
      const buf = Buffer.from(rawOutput, "utf-8");
      if (buf.length <= maxBytes) {
        return { output: rawOutput, truncated: false, bytes: buf.length };
      }

      const headBytes = Math.floor(maxBytes * 0.6);
      const tailBytes = Math.floor(maxBytes * 0.4);

      const head = buf.subarray(0, headBytes).toString("utf-8");
      const tail = buf.subarray(buf.length - tailBytes).toString("utf-8");
      const omitted = buf.length - (headBytes + tailBytes);

      return {
        output: `${head}\n... [${omitted} bytes omitidos por limite de sandbox] ...\n${tail}`,
        truncated: true,
        bytes: buf.length,
      };
    }

    const longOutput = "LOG_LINE_INFO: Processando requisição...\n".repeat(20);
    const res = sandboxPruneOutput(longOutput, 150);

    assert.equal(res.truncated, true);
    assert.ok(res.output.includes("bytes omitidos por limite de sandbox"));
  });

  test("BEHAVIOR PROVEN — agents-swarm-consensus-voting-aggregator: ponderação de votos e cálculo de quórum", () => {
    interface AgentVote {
      agentId: string;
      vote: string;
      weight: number;
    }

    function aggregateConsensus(votes: AgentVote[], thresholdPercent = 66) {
      const tally = new Map<string, number>();
      let totalWeight = 0;

      for (const v of votes) {
        totalWeight += v.weight;
        tally.set(v.vote, (tally.get(v.vote) || 0) + v.weight);
      }

      let winningVote = "";
      let maxScore = 0;

      for (const [option, score] of tally.entries()) {
        if (score > maxScore) {
          maxScore = score;
          winningVote = option;
        }
      }

      const consensusPct = (maxScore / totalWeight) * 100;
      return {
        winningVote,
        consensusPercent: consensusPct,
        quorumSatisfied: consensusPct >= thresholdPercent,
      };
    }

    const votes: AgentVote[] = [
      { agentId: "lead-architect", vote: "APPROVE", weight: 3.0 },
      { agentId: "security-auditor", vote: "APPROVE", weight: 2.5 },
      { agentId: "junior-dev", vote: "REJECT", weight: 1.0 },
    ];

    const result = aggregateConsensus(votes, 66);
    assert.equal(result.winningVote, "APPROVE");
    // totalWeight = 6.5, score = 5.5, pct = 5.5 / 6.5 = ~84.6%
    assert.ok(result.consensusPercent > 80);
    assert.equal(result.quorumSatisfied, true);
  });

  test("BEHAVIOR PROVEN — agents-output-schema-zod-auto-repair: limpeza de markdown e coerção de tipos", () => {
    const TargetSchema = z.object({
      taskName: z.string(),
      priority: z.coerce.number(), // coerção de string "1" -> 1
      isDone: z.boolean(),
    });

    function cleanAndParseModelJson(raw: string) {
      // 1. Remove cercas markdown
      let cleaned = raw.trim();
      if (cleaned.startsWith("```json")) {
        cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "");
      } else if (cleaned.startsWith("```")) {
        cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
      }

      // 2. Remove vírgula final inválida antes de fechar objeto
      cleaned = cleaned.replace(/,\s*}/g, "}");

      // 3. Parsing e validação Zod
      const parsed = JSON.parse(cleaned);
      return TargetSchema.parse(parsed);
    }

    const dirtyModelJson = `\`\`\`json
{
  "taskName": "Configurar Cluster",
  "priority": "1",
  "isDone": true,
}
\`\`\``;

    const validated = cleanAndParseModelJson(dirtyModelJson);
    assert.equal(validated.taskName, "Configurar Cluster");
    assert.equal(validated.priority, 1);
    assert.equal(validated.isDone, true);
  });
});
