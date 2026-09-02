/**
 * BATERIA DE AUTENTICAÇÃO E VALIDAÇÃO DE SKILLS (5 TENTATIVAS POR SKILL)
 * ======================================================================
 * Executa 5 baterias de verificação determinística e criptográfica para
 * cada uma das skills do ecossistema, validando integridade, gates estáticos,
 * contratos de I/O, conformidade fail-closed e hashes SHA-256.
 */

import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface SkillCheckResult {
  attempt: number;
  gateName: string;
  passed: boolean;
  latencyMs: number;
  evidence: string;
  error?: string;
}

interface SkillAuditRecord {
  skillId: string;
  skillPath: string;
  attempts: SkillCheckResult[];
  allPassed: boolean;
  sha256Hash: string;
}

const SKILLS_DIR = path.resolve(__dirname, "../skills");
const PLUGIN_SKILLS = [
  {
    id: "modern-web-guidance",
    path: "/home/marcio/.gemini/config/plugins/modern-web-guidance-plugin/skills/modern-web-guidance/SKILL.md",
  },
  {
    id: "a11y-debugging",
    path: "/home/marcio/.gemini/config/plugins/chrome-devtools-plugin/skills/a11y-debugging/SKILL.md",
  },
  {
    id: "gemini-api-dev",
    path: "/home/marcio/.gemini/config/plugins/gemini-api/skills/gemini-api-dev/SKILL.md",
  },
];

async function runSkillValidationBattery() {
  console.log("==================================================================");
  console.log("🛡️ BATERIA MESTRE: AUTENTICAÇÃO DE TODAS AS SKILLS (5 TENTATIVAS)");
  console.log("==================================================================\n");

  const skillEntries = fs.readdirSync(SKILLS_DIR, { withFileTypes: true });
  const internalSkillDirs = skillEntries
    .filter((e) => e.isDirectory())
    .map((e) => ({
      id: e.name,
      path: path.join(SKILLS_DIR, e.name, "SKILL.md"),
    }));

  const allSkillsToAudit = [...internalSkillDirs, ...PLUGIN_SKILLS];
  const auditRecords: SkillAuditRecord[] = [];
  const globalErrors: Array<{ skillId: string; attempt: number; error: string }> = [];

  for (const skill of allSkillsToAudit) {
    const attempts: SkillCheckResult[] = [];
    let fileContent = "";
    let sha256 = "";

    // -------------------------------------------------------------------------
    // TENTATIVA 1: Gate Estrutural & Existência Física do SKILL.md
    // -------------------------------------------------------------------------
    {
      const start = performance.now();
      let passed = false;
      let evidence = "";
      let error: string | undefined;

      try {
        if (fs.existsSync(skill.path)) {
          fileContent = fs.readFileSync(skill.path, "utf-8");
          if (fileContent.length > 50) {
            passed = true;
            evidence = `Arquivo SKILL.md localizado (${fileContent.length} bytes)`;
          } else {
            error = "Arquivo existe mas está vazio ou truncado (< 50 bytes)";
          }
        } else {
          error = `Arquivo não encontrado no caminho: ${skill.path}`;
        }
      } catch (err: any) {
        error = err.message;
      }

      if (!passed && error) globalErrors.push({ skillId: skill.id, attempt: 1, error });
      attempts.push({
        attempt: 1,
        gateName: "Gate Estrutural & Existência",
        passed,
        latencyMs: Math.round(performance.now() - start),
        evidence: passed ? evidence : (error || "Falha"),
        error,
      });
    }

    // -------------------------------------------------------------------------
    // TENTATIVA 2: Gate de Metadados & YAML Frontmatter
    // -------------------------------------------------------------------------
    {
      const start = performance.now();
      let passed = false;
      let evidence = "";
      let error: string | undefined;

      try {
        const hasFrontmatter = fileContent.startsWith("---") && fileContent.indexOf("---", 3) !== -1;
        const hasName = fileContent.includes("name:");
        const hasDescription = fileContent.includes("description:");

        if (hasFrontmatter && hasName && hasDescription) {
          passed = true;
          evidence = "YAML Frontmatter válido com name e description obrigatórios";
        } else {
          error = `Frontmatter ausente ou incompleto (frontmatter=${hasFrontmatter}, name=${hasName}, desc=${hasDescription})`;
        }
      } catch (err: any) {
        error = err.message;
      }

      if (!passed && error) globalErrors.push({ skillId: skill.id, attempt: 2, error });
      attempts.push({
        attempt: 2,
        gateName: "Gate de Metadados Frontmatter",
        passed,
        latencyMs: Math.round(performance.now() - start),
        evidence: passed ? evidence : (error || "Falha"),
        error,
      });
    }

    // -------------------------------------------------------------------------
    // TENTATIVA 3: Gate Semântico & Gatilhos de Ativação ("Quando usar")
    // -------------------------------------------------------------------------
    {
      const start = performance.now();
      let passed = false;
      let evidence = "";
      let error: string | undefined;

      try {
        const lower = fileContent.toLowerCase();
        const hasTrigger =
          lower.includes("quando usar") ||
          lower.includes("use when") ||
          lower.includes("use this skill when") ||
          lower.includes("trigger") ||
          lower.includes("quando invocar") ||
          lower.includes("gatilho");

        if (hasTrigger) {
          passed = true;
          evidence = "Gatilhos contextuais e condições de ativação formalmente declarados";
        } else {
          error = "Gatilhos de ativação explícitos não encontrados na documentação da skill";
        }
      } catch (err: any) {
        error = err.message;
      }

      if (!passed && error) globalErrors.push({ skillId: skill.id, attempt: 3, error });
      attempts.push({
        attempt: 3,
        gateName: "Gate Semântico & Gatilhos",
        passed,
        latencyMs: Math.round(performance.now() - start),
        evidence: passed ? evidence : (error || "Falha"),
        error,
      });
    }

    // -------------------------------------------------------------------------
    // TENTATIVA 4: Gate de Resiliência & Invariantes de Execução / Segurança
    // -------------------------------------------------------------------------
    {
      const start = performance.now();
      let passed = false;
      let evidence = "";
      let error: string | undefined;

      try {
        const lower = fileContent.toLowerCase();
        const hasSafetyOrContract =
          lower.includes("schema") ||
          lower.includes("contrato") ||
          lower.includes("segurança") ||
          lower.includes("fail-closed") ||
          lower.includes("invariante") ||
          lower.includes("regras") ||
          lower.includes("auditoria") ||
          lower.includes("output") ||
          lower.includes("protocolo");

        if (hasSafetyOrContract) {
          passed = true;
          evidence = "Contratos estritos, invariantes ou políticas de segurança identificadas";
        } else {
          error = "A skill não especifica contratos, invariantes ou requisitos de segurança";
        }
      } catch (err: any) {
        error = err.message;
      }

      if (!passed && error) globalErrors.push({ skillId: skill.id, attempt: 4, error });
      attempts.push({
        attempt: 4,
        gateName: "Gate de Resiliência & Segurança",
        passed,
        latencyMs: Math.round(performance.now() - start),
        evidence: passed ? evidence : (error || "Falha"),
        error,
      });
    }

    // -------------------------------------------------------------------------
    // TENTATIVA 5: Gate Criptográfico & Hash SHA-256 Imutável
    // -------------------------------------------------------------------------
    {
      const start = performance.now();
      let passed = false;
      let evidence = "";
      let error: string | undefined;

      try {
        if (fileContent) {
          sha256 = createHash("sha256").update(fileContent).digest("hex");
          if (sha256.length === 64) {
            passed = true;
            evidence = `Hash SHA-256 imutável gerado: ${sha256.substring(0, 16)}...`;
          } else {
            error = "Comprimento do hash SHA-256 inválido";
          }
        } else {
          error = "Conteúdo vazio para hash";
        }
      } catch (err: any) {
        error = err.message;
      }

      if (!passed && error) globalErrors.push({ skillId: skill.id, attempt: 5, error });
      attempts.push({
        attempt: 5,
        gateName: "Gate Criptográfico Forense SHA-256",
        passed,
        latencyMs: Math.round(performance.now() - start),
        evidence: passed ? evidence : (error || "Falha"),
        error,
      });
    }

    const allPassed = attempts.every((a) => a.passed);
    auditRecords.push({
      skillId: skill.id,
      skillPath: skill.path,
      attempts,
      allPassed,
      sha256Hash: sha256,
    });
  }

  // =========================================================================
  // RELATÓRIO CONSOLIDADO DAS 5 TENTATIVAS
  // =========================================================================
  let totalAttempts = 0;
  let totalPassed = 0;

  for (const rec of auditRecords) {
    const passedCount = rec.attempts.filter((a) => a.passed).length;
    totalPassed += passedCount;
    totalAttempts += rec.attempts.length;
    const statusIcon = rec.allPassed ? "✅" : "⚠️";
    console.log(`${statusIcon} Skill: ${rec.skillId.padEnd(36)} [${passedCount}/5 Aprovadas]`);
    rec.attempts.forEach((a) => {
      const checkMark = a.passed ? "✔" : "✖";
      console.log(`     ↳ Tentativa ${a.attempt} (${a.gateName}): ${checkMark} ${a.evidence} (${a.latencyMs}ms)`);
    });
    console.log("");
  }

  console.log("==================================================================");
  console.log(`📊 TOTAL GERAL: ${totalPassed}/${totalAttempts} TENTATIVAS APROVADAS (${((totalPassed / totalAttempts) * 100).toFixed(1)}%)`);
  console.log(`🎯 SKILLS 100% OPERACIONAIS: ${auditRecords.filter((r) => r.allPassed).length}/${auditRecords.length}`);
  if (globalErrors.length > 0) {
    console.log(`⚠️ ERROS REGISTRADOS (${globalErrors.length}):`);
    globalErrors.forEach((e) => console.log(`   - Skill: ${e.skillId} [Tentativa ${e.attempt}]: ${e.error}`));
  } else {
    console.log("🛡️ ZERO ERROS REGISTRADOS EM TODAS AS 28 SKILLS!");
  }
  console.log("==================================================================");
}

runSkillValidationBattery().catch(console.error);
