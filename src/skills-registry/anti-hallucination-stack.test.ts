import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { SkillRegistrySchema } from "./contract.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../..");

const ANTI_HALLUCINATION_7_LAYERS = [
  { id: "anti-hallucination-source-driven", layer: 1, phase: "Gather" },
  { id: "anti-hallucination-memory-anchor", layer: 2, phase: "Act" },
  { id: "anti-hallucination-clickup-brain", layer: 3, phase: "Act" },
  { id: "anti-hallucination-structured-output", layer: 4, phase: "Verify" },
  { id: "anti-hallucination-adversarial-11", layer: 5, phase: "Verify" },
  { id: "anti-hallucination-doubt-driven", layer: 6, phase: "Verify" },
  { id: "anti-hallucination-deterministic-gate", layer: 7, phase: "Verify" },
];

describe("Anti-Hallucination 7-Layer Stack Contract & Discovery Suite", () => {
  it("deve conter todas as 7 camadas no módulo canônico e com resolução via skills/ e .agents/skills/", () => {
    for (const { id, layer, phase } of ANTI_HALLUCINATION_7_LAYERS) {
      const modulePath = path.join(
        REPO_ROOT,
        `.agents/skills/q1-agent-stack/modules/${id}/SKILL.md`
      );
      assert.ok(
        fs.existsSync(modulePath),
        `Módulo canônico deve existir: ${modulePath}`
      );

      const directSkillsPath = path.join(REPO_ROOT, `skills/${id}/SKILL.md`);
      assert.ok(
        fs.existsSync(directSkillsPath),
        `Resolução direta via skills/ deve existir para layer ${layer} (${id})`
      );

      const content = fs.readFileSync(modulePath, "utf8");
      assert.ok(
        content.startsWith("---"),
        `Skill ${id} deve possuir YAML frontmatter delimitado por ---`
      );
      assert.match(
        content,
        new RegExp(`name:\\s*${id}`),
        `Skill ${id} deve conter name correspondente no frontmatter`
      );
      assert.match(
        content,
        /description:\s*.+/i,
        `Skill ${id} deve conter description descritiva no frontmatter`
      );
    }
  });

  it("deve verificar que a Layer 7 (deterministic-gate) define os 4 gates mecânicos e invariantes estritos", () => {
    const gatePath = path.join(
      REPO_ROOT,
      "skills/anti-hallucination-deterministic-gate/SKILL.md"
    );
    assert.ok(fs.existsSync(gatePath), "deterministic-gate deve existir");

    const content = fs.readFileSync(gatePath, "utf8");
    assert.match(content, /Typecheck/i, "Deve exigir Typecheck");
    assert.match(content, /Tests/i, "Deve exigir Tests");
    assert.match(content, /Lint/i, "Deve exigir Lint");
    assert.match(content, /Build/i, "Deve exigir Build");
    assert.match(
      content,
      /An LLM opinion is never evidence|No LLM judgment substitutes deterministic verification/i,
      "Deve declarar expressamente que opinião de LLM não substitui verificação mecânica"
    );
  });

  it("deve validar que o registro canônico possui todas as 7 camadas cadastradas com contratos válidos", () => {
    const registryPath = path.join(REPO_ROOT, "skills", "registry.json");
    assert.ok(fs.existsSync(registryPath), "skills/registry.json deve existir");

    const raw = JSON.parse(fs.readFileSync(registryPath, "utf8"));
    const validated = SkillRegistrySchema.parse(raw);
    const idMap = new Map(validated.skills.map((s) => [s.id, s]));

    for (const { id } of ANTI_HALLUCINATION_7_LAYERS) {
      assert.ok(
        idMap.has(id),
        `Layer ${id} deve estar registrada em skills/registry.json`
      );
      const entry = idMap.get(id)!;
      assert.equal(entry.domain, "anti-hallucination", `Domínio de ${id} deve ser anti-hallucination`);
      assert.equal(entry.guardrails.evidenceRequired, true, `${id} deve exigir evidenceRequired=true`);
      assert.ok(entry.guardrails.maxAttempts <= 3, `${id} maxAttempts deve ser <= 3`);
    }
  });
});
