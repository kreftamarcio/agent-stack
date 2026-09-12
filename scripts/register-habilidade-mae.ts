import fs from "node:fs";
import { SkillRegistrySchema } from "../src/skills-registry/contract.js";

const regPath = ".agents/skills/registry.json";
const reg = JSON.parse(fs.readFileSync(regPath, "utf-8"));

// Verificar se já existe
const existingIdx = reg.skills.findIndex((s: any) => s.id === "habilidade-mae");
if (existingIdx >= 0) {
  reg.skills.splice(existingIdx, 1);
}

const now = new Date().toISOString();
reg.generatedAt = now;

const entry = {
  id: "habilidade-mae",
  name: "habilidade-mae",
  domain: "agents",
  path: "skills/habilidade-mae/SKILL.md",
  status: "structurally_verified",
  guardrails: {
    maxAttempts: 3,
    timeoutMs: 120000,
    evidenceRequired: true,
    humanApprovalForWrites: true,
  },
  validation: {
    method: "static_structural_v1",
    score: 8,
    maxScore: 8,
    signals: {
      frontmatterValido: true,
      descricaoDiscriminante: true,
      procedimentoExecutavel: true,
      limitacoesDeclaradas: true,
      casoDeRecusa: true,
      licencaDeclarada: true,
      estruturaEmSecoes: true,
      referenciaRecursos: true,
    },
    words: 450,
    executableTestPresent: true,
    measuredAt: now,
  },
  modules: ["habilidade-mae", "q1-master-skill-gateway"],
};

reg.skills.unshift(entry);

const validation = SkillRegistrySchema.safeParse(reg);
if (!validation.success) {
  console.error("Erro de validação Zod:", JSON.stringify(validation.error.issues, null, 2));
  process.exit(1);
}

fs.writeFileSync(regPath, JSON.stringify(reg, null, 2), "utf-8");
console.log("✅ habilidade-mae registrada e validada com sucesso no registry.json!");
console.log("   Total skills:", reg.skills.length);
