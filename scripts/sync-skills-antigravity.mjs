#!/usr/bin/env node
/**
 * Sincroniza o ecossistema cognitivo canônico para `.agents/`,
 * o diretório de descoberta do Antigravity IDE:
 * - `skills/`  -> `.agents/skills/`    (32 skills + módulos + registry.json)
 * - `agents/`  -> `.agents/personas/`  (7 personas: architect, auditor, ...)
 *
 * Uso:  node scripts/sync-skills-antigravity.mjs
 *
 * Comportamento:
 * - Reconstrói os destinos do zero a cada execução (idempotente).
 * - Sem dependências externas (node:fs / node:path).
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const SKILLS_SRC = "skills";
const AGENTS_SRC = "agents";
const SKILLS_DEST = join(".agents", "skills");
const PERSONAS_DEST = join(".agents", "personas");

if (!existsSync(SKILLS_SRC)) {
  console.error(`[sync] diretório de origem não encontrado: ${SKILLS_SRC}`);
  process.exit(1);
}

// --- Skills ---
rmSync(SKILLS_DEST, { recursive: true, force: true });
mkdirSync(SKILLS_DEST, { recursive: true });

const skillEntries = readdirSync(SKILLS_SRC, { withFileTypes: true });
const skillDirs = skillEntries.filter((entry) => entry.isDirectory());

for (const dir of skillDirs) {
  cpSync(join(SKILLS_SRC, dir.name), join(SKILLS_DEST, dir.name), {
    recursive: true,
  });
}

const registryPath = join(SKILLS_SRC, "registry.json");
if (existsSync(registryPath)) {
  cpSync(registryPath, join(SKILLS_DEST, "registry.json"));
}

// --- Personas (agents/) ---
let personaCount = 0;
rmSync(PERSONAS_DEST, { recursive: true, force: true });
if (existsSync(AGENTS_SRC)) {
  mkdirSync(PERSONAS_DEST, { recursive: true });
  const personaFiles = readdirSync(AGENTS_SRC, { withFileTypes: true }).filter(
    (entry) => entry.isFile() && entry.name.endsWith(".md"),
  );
  for (const file of personaFiles) {
    cpSync(join(AGENTS_SRC, file.name), join(PERSONAS_DEST, file.name));
  }
  personaCount = personaFiles.length;
} else {
  console.warn(`[sync] aviso: diretório ${AGENTS_SRC}/ não encontrado; personas puladas.`);
}

writeFileSync(
  join(".agents", "README.md"),
  [
    "# .agents — diretório GERADO (cérebro do Antigravity)",
    "",
    "Espelho gerado do ecossistema cognitivo canônico do Q1 Agent Stack:",
    "",
    "- `skills/`   <- espelho de `skills/` (skills + módulos + registry.json)",
    "- `personas/` <- espelho de `agents/` (personas: architect, auditor, ...)",
    "",
    "NÃO edite arquivos aqui. Edite nas fontes canônicas e execute:",
    "",
    "```bash",
    "node scripts/sync-skills-antigravity.mjs",
    "```",
    "",
  ].join("\n"),
);

console.log(
  `[sync] ${skillDirs.length} skills + ${personaCount} personas sincronizadas para .agents/`,
);
