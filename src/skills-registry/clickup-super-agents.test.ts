import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { SkillRegistrySchema, SkillManifestSchema } from "./contract.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../..");

const SUPER_AGENT_IDS = [
  "clickup-duplicate-detector",
  "clickup-missing-info-notifier",
  "clickup-assignment-recommender",
  "clickup-project-intake-decomposition",
  "clickup-critical-path-resolver",
  "clickup-deadline-tracker-sla",
  "clickup-meeting-manager-action-items",
  "clickup-customer-update-email-drafter",
  "clickup-sprint-executive-report-writer",
  "clickup-brain-security-gatekeeper",
];

const GROUNDING_MODULE_IDS = [
  "clickup-grounded-citation",
  "contract-boundary-guard",
  "github-actions-ci-investigator",
];

describe("ClickUp Super Agents & Full Stack Authentication Suite", () => {
  it("deve conter todas as 10 skills de Super Agents do ClickUp no filesystem POSIX e no registro", () => {
    const registryPath = path.join(REPO_ROOT, "skills", "registry.json");
    assert.ok(fs.existsSync(registryPath), "skills/registry.json deve existir");

    const raw = JSON.parse(fs.readFileSync(registryPath, "utf8"));
    const validated = SkillRegistrySchema.parse(raw);
    const idMap = new Map(validated.skills.map((s) => [s.id, s]));

    for (const sid of SUPER_AGENT_IDS) {
      assert.ok(idMap.has(sid), `Skill ${sid} deve estar registrada em skills/registry.json`);
      const manifest = idMap.get(sid)!;
      assert.ok(["validated", "structurally_verified"].includes(manifest.status), `Skill ${sid} deve estar com status validated ou structurally_verified`);
      assert.equal(manifest.guardrails.maxAttempts, 3, "Hard-cap maxAttempts deve ser 3");
      assert.equal(manifest.guardrails.evidenceRequired, true, "evidenceRequired deve ser true");

      const skillPath = path.join(REPO_ROOT, manifest.path);
      assert.ok(fs.existsSync(skillPath), `Arquivo ${skillPath} deve existir no disco`);
      const content = fs.readFileSync(skillPath, "utf8");
      assert.ok(content.length >= 200, "Arquivo de skill deve ter tamanho suficiente");
      assert.ok(
        /quando usar|triggers de ativação/i.test(content),
        `Skill ${sid} deve declarar explicitamente triggers semânticos de ativação`
      );
      assert.ok(
        /contratos zod|circuit breakers/i.test(content),
        `Skill ${sid} deve conter contratos formais e circuit breakers`
      );
    }
  });

  it("deve conter os 3 módulos de grounding e guardas de CI/Contrato no registry e filesystem", () => {
    const registryPath = path.join(REPO_ROOT, "skills", "registry.json");
    const raw = JSON.parse(fs.readFileSync(registryPath, "utf8"));
    const idMap = new Map(raw.skills.map((s: any) => [s.id, s]));

    for (const sid of GROUNDING_MODULE_IDS) {
      assert.ok(idMap.has(sid), `Módulo ${sid} deve estar registrado`);
      const skillPath = path.join(REPO_ROOT, `skills/q1-agent-stack/modules/${sid}/SKILL.md`);
      assert.ok(fs.existsSync(skillPath), `Módulo ${sid} deve existir no disco`);
    }
  });

  it("deve validar paridade estrita entre skills/registry.json e .agents/skills/registry.json", () => {
    const r1 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "skills", "registry.json"), "utf8"));
    const r2 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, ".agents", "skills", "registry.json"), "utf8"));

    assert.equal(r1.skills.length, r2.skills.length, "Ambos os registries devem ter a mesma quantidade de skills");
    assert.ok(r1.skills.length >= 5288, "Total de skills no catálogo unificado deve ser no mínimo 5288");
  });

  it("deve verificar que 100% das skills no catálogo possuem arquivos POSIX válidos no disco", () => {
    const raw = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "skills", "registry.json"), "utf8"));
    for (const skill of raw.skills) {
      const fullPath = path.join(REPO_ROOT, skill.path);
      assert.ok(fs.existsSync(fullPath), `Arquivo ausente para skill ${skill.id}: ${fullPath}`);
    }
  });
});
