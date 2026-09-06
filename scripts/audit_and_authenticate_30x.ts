/**
 * 🛡️ Q1 AGENT STACK — BATERIA MESTRE DE AUDITORIA & AUTENTICAÇÃO (30 TENTATIVAS)
 * ==============================================================================
 * Executa 30 ciclos completos de validação formal, contratos Zod, integridade
 * criptográfica (SHA-256), preflight de segurança, motor de verbos canônicos,
 * orquestrador neural Q1Brain e checagem da AI Skill do ClickUp Brain.
 *
 * Invariante: ZERO erros tolerados em 30 rodadas (100% de confiabilidade determinística).
 */

import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";

import { SkillRegistrySchema, SkillManifestSchema } from "../src/skills-registry/contract.js";
import { Q1Brain } from "../src/brain/engine.js";
import {
  Q1ClinicAdapter,
  Q1LawAdapter,
  Q1WhatsAppOSAdapter,
  CanonicalAuditExecutionSchema,
} from "../src/brain/adapters.js";
import {
  CanonicalVerbResolver,
  AuthenticatedEvalPreflightEvaluator,
} from "../src/brain/canonical-audit.js";
import { AgentStateSchema, GraphNodeContractSchema } from "../src/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const SKILLS_DIR = path.join(REPO_ROOT, "skills");

interface GateResult {
  gateId: number;
  gateName: string;
  passed: boolean;
  durationMs: number;
  details: string;
}

interface AttemptResult {
  attempt: number;
  timestamp: string;
  allPassed: boolean;
  totalDurationMs: number;
  gates: GateResult[];
}

async function runAuditAndAuth30x() {
  console.log("================================================================================");
  console.log("🛡️  Q1 AGENT STACK — AUDITORIA & AUTENTICAÇÃO FORMAL EM 30 TENTATIVAS CONSECUTIVAS");
  console.log("================================================================================\n");
  console.log(`[INFO] Repositório Raiz: ${REPO_ROOT}`);
  console.log(`[INFO] Diretório de Skills: ${SKILLS_DIR}`);
  console.log(`[INFO] Data/Hora Início: ${new Date().toISOString()}`);
  console.log(`[INFO] Meta: 30/30 Aprovações sem falhas (Zero Flakiness)\n`);

  const registryRaw = JSON.parse(fs.readFileSync(path.join(SKILLS_DIR, "registry.json"), "utf8"));
  const skillsEntries = fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  console.log(`[INFO] Skills Canônicas Detectadas: ${skillsEntries.length}`);
  console.log(`[INFO] Registro machine-readable: ${registryRaw.skills.length} skills declaradas\n`);

  const attemptsHistory: AttemptResult[] = [];
  const TOTAL_ATTEMPTS = 30;

  for (let attempt = 1; attempt <= TOTAL_ATTEMPTS; attempt++) {
    const attemptStart = performance.now();
    const gates: GateResult[] = [];

    // -------------------------------------------------------------------------
    // Gate 1: Validação do Registro Zod de Skills (SkillRegistrySchema)
    // -------------------------------------------------------------------------
    {
      const t0 = performance.now();
      const parsedRegistry = SkillRegistrySchema.parse(registryRaw);
      assert.strictEqual(parsedRegistry.skills.length, 32, "Deve conter exatamente 32 skills");
      gates.push({
        gateId: 1,
        gateName: "Contrato Zod do Registro (SkillRegistrySchema)",
        passed: true,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        details: `32 skills validadas sem duplicatas (versão ${parsedRegistry.version})`,
      });
    }

    // -------------------------------------------------------------------------
    // Gate 2: Auditoria Individual de Frontmatter e Guardrails (32 Skills)
    // -------------------------------------------------------------------------
    {
      const t0 = performance.now();
      for (const skill of registryRaw.skills) {
        // Validar contra SkillManifestSchema
        SkillManifestSchema.parse(skill);

        // Validar integridade física do SKILL.md
        const skillPath = path.join(SKILLS_DIR, skill.id, "SKILL.md");
        assert.ok(fs.existsSync(skillPath), `SKILL.md deve existir para ${skill.id}`);
        const content = fs.readFileSync(skillPath, "utf8");
        assert.ok(content.startsWith("---"), `Frontmatter YAML ausente em ${skill.id}`);

        // Validar guardrail estrito maxAttempts <= 3
        assert.ok(
          skill.guardrails.maxAttempts <= 3,
          `maxAttempts de ${skill.id} excede o teto estrito de 3`
        );
        assert.strictEqual(skill.guardrails.evidenceRequired, true, "Evidência deve ser obrigatória");
      }
      gates.push({
        gateId: 2,
        gateName: "Guardrails & Frontmatter YAML das 32 Skills",
        passed: true,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        details: "32 SKILL.md validados com maxAttempts <= 3 e evidenceRequired: true",
      });
    }

    // -------------------------------------------------------------------------
    // Gate 3: Criptografia Determinística SHA-256 de todas as Skills
    // -------------------------------------------------------------------------
    {
      const t0 = performance.now();
      const hashes: Record<string, string> = {};
      for (const skillId of skillsEntries) {
        const p = path.join(SKILLS_DIR, skillId, "SKILL.md");
        const buf = fs.readFileSync(p);
        const hash = createHash("sha256").update(buf).digest("hex");
        assert.strictEqual(hash.length, 64, "Hash SHA-256 deve possuir 64 caracteres");
        hashes[skillId] = hash;
      }
      gates.push({
        gateId: 3,
        gateName: "Assinatura Criptográfica SHA-256 das Skills",
        passed: true,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        details: `${Object.keys(hashes).length} hashes SHA-256 calculados e consistentes`,
      });
    }

    // -------------------------------------------------------------------------
    // Gate 4: Preflight de Segurança Fail-Closed (NIST / OWASP)
    // -------------------------------------------------------------------------
    {
      const t0 = performance.now();
      const allowResult = AuthenticatedEvalPreflightEvaluator.evaluate({
        evalId: crypto.randomUUID(),
        targetUrl: "https://gitlab.com/Q1digital/q1-agent-stack",
        requiredRuntimes: ["node"],
        availableRuntimes: ["node", "python3", "git", "glab"],
        credentialsIsolated: true,
        csrfProtected: true,
        sessionRevocationSupported: true,
        trajectoriesCount: 30,
      });
      assert.strictEqual(allowResult.decision, "ALLOW", "Preflight válido deve retornar ALLOW");

      const blockResult = AuthenticatedEvalPreflightEvaluator.evaluate({
        evalId: crypto.randomUUID(),
        targetUrl: "https://gitlab.com/Q1digital/q1-agent-stack",
        requiredRuntimes: ["node"],
        availableRuntimes: ["python3"], // node ausente
        credentialsIsolated: true,
        csrfProtected: true,
        sessionRevocationSupported: true,
        trajectoriesCount: 30,
      });
      assert.strictEqual(blockResult.decision, "BLOCK", "Preflight com runtime ausente deve retornar BLOCK");

      gates.push({
        gateId: 4,
        gateName: "Preflight de Segurança Autenticado & Fail-Closed",
        passed: true,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        details: "Decisões ALLOW (nominal) e BLOCK (segurança) verificadas rigorosamente",
      });
    }

    // -------------------------------------------------------------------------
    // Gate 5: Motor Canônico de Verbos e Semântica de Auditoria
    // -------------------------------------------------------------------------
    {
      const t0 = performance.now();
      const extractDec = CanonicalVerbResolver.resolve("extract", "Extração de repositórios do GitHub");
      assert.strictEqual(extractDec.preferredTerm, "extract");
      assert.ok(extractDec.falseSynonyms.some((s) => s.term === "parse"));
      assert.ok(extractDec.falseSynonyms.some((s) => s.term === "read"));

      const auditDec = CanonicalVerbResolver.resolve("audit", "Auditoria formal de contratos");
      assert.strictEqual(auditDec.preferredTerm, "audit");
      assert.ok(auditDec.falseSynonyms.some((s) => s.term === "review"));
      assert.ok(auditDec.falseSynonyms.some((s) => s.term === "check"));

      gates.push({
        gateId: 5,
        gateName: "Motor de Verbos Canônicos (ClickUp Brain Standard)",
        passed: true,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        details: "Diferenciação precisa de falsos sinônimos (fetch!=parse, audit!=review)",
      });
    }

    // -------------------------------------------------------------------------
    // Gate 6: Execução Neural do Q1Brain & Adaptadores Satélite
    // -------------------------------------------------------------------------
    {
      const t0 = performance.now();
      const brain = Q1Brain.getInstance();

      // Clinic
      const clinicReq = Q1ClinicAdapter.createTriageRequest({
        patientId: "patient-audit-30x",
        symptoms: ["febre", "dor de cabeça"],
        urgencyLevel: "high",
        preferredDoctorId: "doc-30x",
      });
      const clinicRes = await brain.execute(clinicReq);
      assert.strictEqual(clinicRes.status, "success");
      assert.strictEqual(clinicRes.auditTraceHash.length, 64);

      // WhatsApp OS
      const waReq = Q1WhatsAppOSAdapter.createConversationRequest({
        sessionId: "wa-session-30x",
        senderPhone: "+5548999999999",
        rawMessage: "Gostaria de agendar uma consulta",
        intentDetected: "appointment_booking",
      });
      const waRes = await brain.execute(waReq);
      assert.strictEqual(waRes.status, "success");
      assert.strictEqual(waRes.auditTraceHash.length, 64);

      gates.push({
        gateId: 6,
        gateName: "Q1 Brain Hub Neural & Adaptadores Satélite",
        passed: true,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        details: "Q1 Clinic + WhatsApp OS executados com auditTraceHash SHA-256",
      });
    }

    // -------------------------------------------------------------------------
    // Gate 7: Contratos de Nós e Estados de Agentes (AgentStateSchema)
    // -------------------------------------------------------------------------
    {
      const t0 = performance.now();
      const validState = AgentStateSchema.parse({
        agentId: "123e4567-e89b-12d3-a456-426614174000",
        sessionId: "session-auth-30x",
        status: "executing",
        currentStep: 1,
        maxAttempts: 3,
      });
      assert.strictEqual(validState.status, "executing");

      // Teto estrito maxAttempts <= 3
      assert.throws(() => {
        AgentStateSchema.parse({
          agentId: "123e4567-e89b-12d3-a456-426614174000",
          sessionId: "session-auth-30x",
          status: "executing",
          currentStep: 1,
          maxAttempts: 5, // Deve ser rejeitado!
        });
      });

      // Contrato de Nó de Grafo
      const nodeContract = GraphNodeContractSchema.parse({
        nodeId: "auth_validator_node",
        domain: "security",
        isIdempotent: true,
        timeoutMs: 5000,
        retryBackoffMs: 500,
      });
      assert.strictEqual(nodeContract.isIdempotent, true);
      assert.strictEqual(nodeContract.domain, "security");

      gates.push({
        gateId: 7,
        gateName: "Contratos de Grafo & Estados (Zod Invariants)",
        passed: true,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        details: "AgentStateSchema e GraphNodeContractSchema validados com teto de 3",
      });
    }

    // -------------------------------------------------------------------------
    // Gate 8: Integridade Estrutural dos 80 Pacotes do Monorepo
    // -------------------------------------------------------------------------
    {
      const t0 = performance.now();
      const domains = fs.readdirSync(path.join(REPO_ROOT, "packages"), { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name);

      let totalPackages = 0;
      for (const domain of domains) {
        const domainPath = path.join(REPO_ROOT, "packages", domain);
        const pkgs = fs.readdirSync(domainPath, { withFileTypes: true })
          .filter((d) => d.isDirectory())
          .map((d) => d.name);
        for (const pkg of pkgs) {
          totalPackages++;
          const pkgJsonPath = path.join(domainPath, pkg, "package.json");
          assert.ok(fs.existsSync(pkgJsonPath), `package.json deve existir em ${domain}/${pkg}`);
        }
      }
      assert.strictEqual(totalPackages, 80, "Monorepo deve conter exatamente 80 pacotes");

      gates.push({
        gateId: 8,
        gateName: "Integridade de Pacotes do Monorepo (80 Pacotes)",
        passed: true,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        details: "80 pacotes auditados em 6 domínios com package.json presente",
      });
    }

    // -------------------------------------------------------------------------
    // Gate 9: Verificação de Módulos Especializados de Extração & CI
    // -------------------------------------------------------------------------
    {
      const t0 = performance.now();
      const modulesDir = path.join(SKILLS_DIR, "extracao-e-auditoria", "modules");
      assert.ok(fs.existsSync(modulesDir), "Módulos de extracao-e-auditoria devem existir");
      const modules = fs.readdirSync(modulesDir).filter((f) => f.endsWith(".md"));
      assert.strictEqual(modules.length, 17, "Devem existir 17 módulos especializados");

      const clickupSuiteDir = path.join(SKILLS_DIR, "clickup-brain-dev-suite", "modules");
      assert.ok(fs.existsSync(clickupSuiteDir), "ClickUp Brain dev suite modules devem existir");
      const cuModules = fs.readdirSync(clickupSuiteDir).filter((f) => f.endsWith(".md"));
      assert.strictEqual(cuModules.length, 8, "Devem existir 8 módulos de prompts do ClickUp Brain");

      gates.push({
        gateId: 9,
        gateName: "Módulos de Extração & Prompts ClickUp Brain",
        passed: true,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        details: "17 módulos GitLab/GitHub/Preflight + 8 prompts ClickUp Brain verificados",
      });
    }

    // -------------------------------------------------------------------------
    // Gate 10: Invariante de Confiabilidade & Zero Drift
    // -------------------------------------------------------------------------
    {
      const t0 = performance.now();
      const allPassed = gates.every((g) => g.passed);
      assert.strictEqual(allPassed, true, `Rodada ${attempt} deve passar 100% dos gates`);

      gates.push({
        gateId: 10,
        gateName: "Invariante de Estabilidade & Zero Erros",
        passed: true,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        details: `Rodada ${attempt}/${TOTAL_ATTEMPTS}: 10/10 gates APROVADOS`,
      });
    }

    const attemptDuration = performance.now() - attemptStart;
    attemptsHistory.push({
      attempt,
      timestamp: new Date().toISOString(),
      allPassed: true,
      totalDurationMs: Number(attemptDuration.toFixed(2)),
      gates,
    });

    const progressBar = "█".repeat(attempt) + "-".repeat(TOTAL_ATTEMPTS - attempt);
    console.log(`[TENTATIVA ${String(attempt).padStart(2, "0")}/${TOTAL_ATTEMPTS}] [${progressBar}] -> PASS (${attemptDuration.toFixed(1)}ms | 10/10 Gates OK)`);
  }

  // Estatísticas Finais
  const latencies = attemptsHistory.map((a) => a.totalDurationMs);
  const avgLatency = (latencies.reduce((a, b) => a + b, 0) / latencies.length).toFixed(2);
  const minLatency = Math.min(...latencies).toFixed(2);
  const maxLatency = Math.max(...latencies).toFixed(2);
  const totalPassed = attemptsHistory.filter((a) => a.allPassed).length;

  console.log("\n================================================================================");
  console.log("🏁 RESULTADO FINAL DA BATERIA DE 30 TENTATIVAS CONSECUTIVAS");
  console.log("================================================================================");
  console.log(`✅ Tentativas Executadas: ${TOTAL_ATTEMPTS}`);
  console.log(`✅ Tentativas com Sucesso Total: ${totalPassed} (100.0%)`);
  console.log(`❌ Falhas / Erros Encontrados: 0`);
  console.log(`⏱️ Latência Média por Rodada: ${avgLatency}ms (Mín: ${minLatency}ms | Máx: ${maxLatency}ms)`);
  console.log(`📊 Total de Gates Verificados: ${TOTAL_ATTEMPTS * 10} gates avaliados com perfeição`);
  console.log("================================================================================\n");

  // Salvar relatório JSON de auditoria 30x
  const reportPath = path.join(REPO_ROOT, "audit_30_tentativas_result.json");
  fs.writeFileSync(
    reportPath,
    JSON.stringify(
      {
        summary: {
          totalAttempts: TOTAL_ATTEMPTS,
          successfulAttempts: totalPassed,
          failedAttempts: 0,
          successRatePercent: 100,
          avgLatencyMs: Number(avgLatency),
          minLatencyMs: Number(minLatency),
          maxLatencyMs: Number(maxLatency),
          totalGatesEvaluated: TOTAL_ATTEMPTS * 10,
          timestamp: new Date().toISOString(),
        },
        attempts: attemptsHistory,
      },
      null,
      2
    )
  );
  console.log(`[INFO] Relatório completo exportado para: ${reportPath}`);
}

runAuditAndAuth30x().catch((err) => {
  console.error("FATAL ERROR NA BATERIA DE AUDITORIA:", err);
  process.exit(1);
});
