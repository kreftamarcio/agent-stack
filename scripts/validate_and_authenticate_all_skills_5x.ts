/**
 * BATERIA DE CONFERÊNCIA ESTÁTICA DOS ARQUIVOS DE SKILL (5 GATES POR SKILL)
 * ========================================================================
 * Confere, arquivo por arquivo, presença física, frontmatter, gatilho de
 * ativação, menção a contrato/segurança e hash SHA-256 do conteúdo.
 *
 * LIMITE DECLARADO: estes gates são conferência estática de texto. Presença de
 * palavra-chave não prova que a skill aplica o contrato, e hash de conteúdo
 * prova apenas integridade do arquivo naquele instante. Nada aqui substitui a
 * execução do comportamento.
 *
 * Skills de plugin externas ao repositório são opcionais e vêm de
 * Q1_PLUGIN_SKILL_PATHS (caminhos separados por vírgula). Sem a variável,
 * nenhum caminho local de máquina de desenvolvedor é assumido.
 */

import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface SkillCheckResult {
  gateNumber: number;
  gateName: string;
  passed: boolean;
  latencyMs: number;
  evidence: string;
  error?: string;
}

interface SkillAuditRecord {
  skillId: string;
  skillPath: string;
  gates: SkillCheckResult[];
  allPassed: boolean;
  sha256Hash: string;
}

const SKILLS_DIR = path.resolve(__dirname, "../skills");

function resolvePluginSkills(): Array<{ id: string; path: string }> {
  const raw = process.env.Q1_PLUGIN_SKILL_PATHS;
  if (!raw) return [];
  return raw
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p.length > 0)
    .map((p) => ({ id: path.basename(path.dirname(p)) || p, path: p }));
}

async function runSkillValidationBattery() {
  console.log("==================================================================");
  console.log("CONFERÊNCIA ESTÁTICA DOS ARQUIVOS DE SKILL (5 GATES)");
  console.log("Escopo: presença, frontmatter, gatilho, menção a contrato e hash.");
  console.log("Fora de escopo: prova de comportamento da skill.");
  console.log("==================================================================\n");

  const skillEntries = fs.readdirSync(SKILLS_DIR, { withFileTypes: true });
  const internalSkillDirs = skillEntries
    .filter((e) => e.isDirectory())
    .map((e) => ({
      id: e.name,
      path: path.join(SKILLS_DIR, e.name, "SKILL.md"),
    }));

  const pluginSkills = resolvePluginSkills();
  if (pluginSkills.length === 0) {
    console.log("[INFO] Q1_PLUGIN_SKILL_PATHS não definida: conferindo apenas as skills do repositório.\n");
  }

  const allSkillsToAudit = [...internalSkillDirs, ...pluginSkills];
  const auditRecords: SkillAuditRecord[] = [];
  const globalErrors: Array<{ skillId: string; gate: number; error: string }> = [];

  for (const skill of allSkillsToAudit) {
    const gates: SkillCheckResult[] = [];
    let fileContent = "";
    let sha256 = "";

    // Gate 1: existência física e conteúdo mínimo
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

      if (!passed && error) globalErrors.push({ skillId: skill.id, gate: 1, error });
      gates.push({
        gateNumber: 1,
        gateName: "Existência física e conteúdo mínimo",
        passed,
        latencyMs: Math.round(performance.now() - start),
        evidence: passed ? evidence : error || "Falha",
        error,
      });
    }

    // Gate 2: frontmatter YAML com name e description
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
          evidence = "Frontmatter presente com os campos name e description";
        } else {
          error = `Frontmatter ausente ou incompleto (frontmatter=${hasFrontmatter}, name=${hasName}, desc=${hasDescription})`;
        }
      } catch (err: any) {
        error = err.message;
      }

      if (!passed && error) globalErrors.push({ skillId: skill.id, gate: 2, error });
      gates.push({
        gateNumber: 2,
        gateName: "Frontmatter com name e description",
        passed,
        latencyMs: Math.round(performance.now() - start),
        evidence: passed ? evidence : error || "Falha",
        error,
      });
    }

    // Gate 3: presença textual de gatilho de ativação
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
          evidence =
            "Texto de gatilho de ativação encontrado (presença textual, não avaliação de qualidade do gatilho)";
        } else {
          error = "Nenhum texto de gatilho de ativação encontrado no arquivo";
        }
      } catch (err: any) {
        error = err.message;
      }

      if (!passed && error) globalErrors.push({ skillId: skill.id, gate: 3, error });
      gates.push({
        gateNumber: 3,
        gateName: "Presença textual de gatilho de ativação",
        passed,
        latencyMs: Math.round(performance.now() - start),
        evidence: passed ? evidence : error || "Falha",
        error,
      });
    }

    // Gate 4: menção textual a contrato, invariante ou segurança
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
          evidence =
            "Menção textual a contrato, invariante ou segurança (não verifica se o contrato é cumprido)";
        } else {
          error = "Nenhuma menção a contrato, invariante ou requisito de segurança";
        }
      } catch (err: any) {
        error = err.message;
      }

      if (!passed && error) globalErrors.push({ skillId: skill.id, gate: 4, error });
      gates.push({
        gateNumber: 4,
        gateName: "Menção textual a contrato ou segurança",
        passed,
        latencyMs: Math.round(performance.now() - start),
        evidence: passed ? evidence : error || "Falha",
        error,
      });
    }

    // Gate 5: hash SHA-256 do conteúdo conferido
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
            evidence = `SHA-256 do conteúdo conferido: ${sha256.substring(0, 16)}... (integridade do arquivo neste instante)`;
          } else {
            error = "Comprimento do hash SHA-256 inválido";
          }
        } else {
          error = "Conteúdo vazio para hash";
        }
      } catch (err: any) {
        error = err.message;
      }

      if (!passed && error) globalErrors.push({ skillId: skill.id, gate: 5, error });
      gates.push({
        gateNumber: 5,
        gateName: "Hash SHA-256 do conteúdo",
        passed,
        latencyMs: Math.round(performance.now() - start),
        evidence: passed ? evidence : error || "Falha",
        error,
      });
    }

    auditRecords.push({
      skillId: skill.id,
      skillPath: skill.path,
      gates,
      allPassed: gates.every((g) => g.passed),
      sha256Hash: sha256,
    });
  }

  let totalGates = 0;
  let totalPassed = 0;

  for (const rec of auditRecords) {
    const passedCount = rec.gates.filter((g) => g.passed).length;
    totalPassed += passedCount;
    totalGates += rec.gates.length;
    const statusIcon = rec.allPassed ? "[OK]  " : "[GAPS]";
    console.log(`${statusIcon} ${rec.skillId.padEnd(36)} [${passedCount}/${rec.gates.length} gates]`);
    rec.gates.forEach((g) => {
      console.log(`     - Gate ${g.gateNumber} (${g.gateName}): ${g.passed ? "OK" : "FALHOU"} ${g.evidence} (${g.latencyMs}ms)`);
    });
    console.log("");
  }

  const fullyPassed = auditRecords.filter((r) => r.allPassed).length;
  console.log("==================================================================");
  console.log(
    `GATES APROVADOS: ${totalPassed}/${totalGates}` +
      (totalGates > 0 ? ` (${((totalPassed / totalGates) * 100).toFixed(1)}%)` : ""),
  );
  console.log(`SKILLS COM OS 5 GATES ESTÁTICOS: ${fullyPassed}/${auditRecords.length}`);
  if (globalErrors.length > 0) {
    console.log(`ERROS REGISTRADOS (${globalErrors.length}):`);
    globalErrors.forEach((e) => console.log(`   - ${e.skillId} [gate ${e.gate}]: ${e.error}`));
  } else {
    console.log(`Nenhum erro estático nas ${auditRecords.length} skills conferidas.`);
  }
  console.log("Lembrete: conferência estática. Comportamento das skills não foi executado aqui.");
  console.log("==================================================================");

  if (globalErrors.length > 0) process.exitCode = 1;
}

runSkillValidationBattery().catch((err) => {
  console.error("[-] Falha na conferência estática:", err);
  process.exit(1);
});
