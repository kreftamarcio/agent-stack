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
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const SKILLS_SRC = "skills";
const AGENTS_SRC = "agents";
const SKILLS_DEST = join(".agents", "skills");
const PERSONAS_DEST = join(".agents", "personas");

if (!existsSync(SKILLS_SRC) && !existsSync(SKILLS_DEST)) {
  console.error(`[sync] diretório de origem não encontrado: ${SKILLS_SRC}`);
  process.exit(1);
}

// --- Skills ---
let syncCount = 0;
const isSkillsSymlinkToDest = existsSync(SKILLS_SRC) && existsSync(SKILLS_DEST) && realpathSync(SKILLS_SRC) === realpathSync(SKILLS_DEST);

if (isSkillsSymlinkToDest) {
  const registryPath = join(SKILLS_DEST, "registry.json");
  if (existsSync(registryPath)) {
    const registry = JSON.parse(readFileSync(registryPath, "utf8"));
    syncCount = registry.skills.length;
  } else {
    syncCount = readdirSync(SKILLS_DEST, { withFileTypes: true }).filter((e) => e.isDirectory()).length;
  }
} else {
  rmSync(SKILLS_DEST, { recursive: true, force: true });
  mkdirSync(SKILLS_DEST, { recursive: true });

  const registryPath = join(SKILLS_SRC, "registry.json");
  let skills = [];
  if (existsSync(registryPath)) {
    const registry = JSON.parse(readFileSync(registryPath, "utf8"));
    skills = registry.skills;
    cpSync(registryPath, join(SKILLS_DEST, "registry.json"));
    const mcpToolPath = join(SKILLS_SRC, "registry.mcp-tool.json");
    if (existsSync(mcpToolPath)) {
      cpSync(mcpToolPath, join(SKILLS_DEST, "registry.mcp-tool.json"));
    }
  } else {
    const skillEntries = readdirSync(SKILLS_SRC, { withFileTypes: true });
    skills = skillEntries
      .filter((entry) => entry.isDirectory())
      .map((entry) => ({ id: entry.name, path: join(SKILLS_SRC, entry.name, "SKILL.md") }));
  }

  for (const skill of skills) {
    const skillDir = skill.path ? join(process.cwd(), skill.path.replace(/\/[^/]+$/, "")) : join(SKILLS_SRC, skill.id);
    if (existsSync(skillDir)) {
      cpSync(skillDir, join(SKILLS_DEST, skill.id), {
        recursive: true,
      });
      syncCount++;
    } else {
      console.warn(`[sync] aviso: ${skillDir} não encontrado; pulando.`);
    }
  }
}

// --- Personas ---
let personaCount = 0;
if (existsSync(AGENTS_SRC)) {
  rmSync(PERSONAS_DEST, { recursive: true, force: true });
  mkdirSync(PERSONAS_DEST, { recursive: true });
  const personaFiles = readdirSync(AGENTS_SRC, { withFileTypes: true }).filter(
    (entry) => entry.isFile() && entry.name.endsWith(".md"),
  );
  for (const file of personaFiles) {
    cpSync(join(AGENTS_SRC, file.name), join(PERSONAS_DEST, file.name));
  }
  personaCount = personaFiles.length;
} else if (existsSync(PERSONAS_DEST)) {
  const personaFiles = readdirSync(PERSONAS_DEST, { withFileTypes: true }).filter(
    (entry) => entry.isFile() && entry.name.endsWith(".md"),
  );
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
  `[sync] ${syncCount} skills + ${personaCount} personas sincronizadas para .agents/`,
);
