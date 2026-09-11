import fs from "node:fs";
import { SkillRegistrySchema } from "../src/skills-registry/contract.ts";

const raw = JSON.parse(fs.readFileSync("skills/registry.json", "utf8"));
try {
  const validated = SkillRegistrySchema.parse(raw);
  console.log("✅ ZOD VALIDATION PASSED! Total skills count:", validated.skills.length);
} catch (err: any) {
  console.error("❌ Zod Error:", err.errors?.slice(0, 10) || err);
  process.exit(1);
}
