/**
 * Valida o catálogo de candidatas autenticadas (catalog/candidates-v0.2.json) contra SkillCatalogEntry.
 * Sai com código 1 se qualquer entrada falhar. Uso: node dist/validate-catalog.js [caminho]
 */
import { readFileSync } from "node:fs";
import { SkillCatalogEntry } from "./q1-eval-contract.js";

const path = process.argv[2] ?? new URL("../../catalog/candidates-v0.2.json", import.meta.url);
const raw = JSON.parse(readFileSync(path, "utf8")) as { version: string; generatedAt: string; entries: unknown[] };
let failures = 0;
const byState: Record<string, number> = {};
for (const e of raw.entries) {
  const r = SkillCatalogEntry.safeParse(e);
  const id = (e as { id?: string }).id ?? "(sem id)";
  if (r.success) {
    byState[r.data.selectionState] = (byState[r.data.selectionState] ?? 0) + 1;
    console.log(`PASS  ${id}  [${r.data.selectionState} / ${r.data.skillState}]`);
  } else {
    failures++;
    console.log(`FAIL  ${id}  ${r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).slice(0, 3).join(" | ")}`);
  }
}
console.log(`\nentradas: ${raw.entries.length} · por estado: ${JSON.stringify(byState)} · falhas: ${failures}`);
process.exit(failures === 0 ? 0 : 1);
