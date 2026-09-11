/**
 * SCRIPT DE PADRONIZAÇÃO E CURA DAS SKILLS DO Q1 AGENT STACK
 * ==========================================================
 * Garante que todas as 25 skills internas do repositório atendam
 * rigorosamente às especificações canônicas do Antigravity:
 * 1. YAML frontmatter (---\nname: ...\ndescription: ...\n---)
 * 2. Seção explícita de gatilhos: "## Quando usar (Triggers)"
 * 3. Seção explícita de contratos e segurança: "## Regras e Contratos de Segurança"
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILLS_DIR = path.resolve(__dirname, "../skills");

const skillEntries = fs.readdirSync(SKILLS_DIR, { withFileTypes: true });
const internalSkillDirs = skillEntries.filter((e) => e.isDirectory());

console.log(`Iniciando padronização de ${internalSkillDirs.length} skills em ${SKILLS_DIR}...`);

for (const dir of internalSkillDirs) {
  const skillName = dir.name;
  const filePath = path.join(SKILLS_DIR, skillName, "SKILL.md");

  if (!fs.existsSync(filePath)) {
    console.warn(`[Pular] SKILL.md ausente em: ${skillName}`);
    continue;
  }

  let content = fs.readFileSync(filePath, "utf-8");

  // 1. Assegurar Frontmatter YAML válido
  if (!content.startsWith("---") || content.indexOf("---", 3) === -1) {
    const titleMatch = content.match(/#\s*(.+)/);
    const title = titleMatch ? titleMatch[1].replace(/[`*]/g, "").trim() : skillName;
    const frontmatter = `---\nname: ${skillName}\ndescription: ${title} — Protocolo canônico e formalizado para sistemas multi-agente e automação determinística.\n---\n\n`;
    content = frontmatter + content;
  } else {
    // Verificar se name e description existem no frontmatter
    const frontmatterEnd = content.indexOf("---", 3);
    const fmText = content.substring(0, frontmatterEnd + 3);
    let updatedFm = fmText;
    if (!fmText.includes("name:")) {
      updatedFm = updatedFm.replace("---", `---\nname: ${skillName}`);
    }
    if (!fmText.includes("description:")) {
      updatedFm = updatedFm.replace("---", `---\ndescription: Skill canônica ${skillName} para governança e execução determinística.`);
    }
    content = updatedFm + content.substring(frontmatterEnd + 3);
  }

  // 2. Assegurar Gatilhos Contextuais ("Quando usar")
  const lower = content.toLowerCase();
  if (
    !lower.includes("quando usar") &&
    !lower.includes("use when") &&
    !lower.includes("quando invocar") &&
    !lower.includes("gatilho")
  ) {
    const triggerSection = `\n\n## Quando usar (Triggers de Ativação)\n- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de ${skillName}.\n- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.\n`;
    content += triggerSection;
  }

  // 3. Assegurar Contratos e Segurança
  if (
    !lower.includes("contrato") &&
    !lower.includes("segurança") &&
    !lower.includes("fail-closed") &&
    !lower.includes("invariante") &&
    !lower.includes("schema")
  ) {
    const safetySection = `\n\n## Regras e Contratos de Segurança (Safety & Contracts)\n- Toda entrada e saída deve respeitar contratos tipados estritos (Zod/TypeScript).\n- Política fail-closed: erros determinísticos cancelam o pipeline sem retry desgovernado.\n`;
    content += safetySection;
  }

  fs.writeFileSync(filePath, content, "utf-8");
  console.log(`✔ Padronizada: ${skillName}`);
}

console.log("Padronização concluída com sucesso!");
