#!/usr/bin/env node
/**
 * Sincroniza o catálogo canônico `skills/` para `.agents/skills/`,
 * o diretório de descoberta de skills do Antigravity IDE.
 *
 * Uso:  node scripts/sync-skills-antigravity.mjs
 *
 * Comportamento:
 * - Reconstrói `.agents/skills/` do zero a cada execução (idempotente).
 * - Copia apenas diretórios de skill (cada um com seu SKILL.md e modules/).
 * - Copia também `skills/registry.json` para descoberta programática.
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

const SRC = "skills";
const DEST = join(".agents", "skills");

if (!existsSync(SRC)) {
  console.error(`[sync] diretório de origem não encontrado: ${SRC}`);
  process.exit(1);
}

rmSync(DEST, { recursive: true, force: true });
mkdirSync(DEST, { recursive: true });

const entries = readdirSync(SRC, { withFileTypes: true });
const skillDirs = entries.filter((entry) => entry.isDirectory());

for (const dir of skillDirs) {
  cpSync(join(SRC, dir.name), join(DEST, dir.name), { recursive: true });
}

const registryPath = join(SRC, "registry.json");
if (existsSync(registryPath)) {
  cpSync(registryPath, join(DEST, "registry.json"));
}

writeFileSync(
  join(DEST, "README.md"),
  [
    "# .agents/skills — diretório GERADO",
    "",
    "Este diretório é um espelho gerado do catálogo canônico `skills/`,",
    "no caminho de descoberta do Antigravity IDE.",
    "",
    "NÃO edite arquivos aqui. Edite em `skills/` e execute:",
    "",
    "```bash",
    "node scripts/sync-skills-antigravity.mjs",
    "```",
    "",
  ].join("\n"),
);

console.log(
  `[sync] ${skillDirs.length} skills sincronizadas para ${DEST} (+ registry.json)`,
);
