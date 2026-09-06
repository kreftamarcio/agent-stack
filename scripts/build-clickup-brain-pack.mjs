#!/usr/bin/env node
/**
 * Empacota todas as skills em um único documento Markdown
 * (`dist/clickup-brain-pack.md`) pronto para ser publicado como Doc
 * no ClickUp, permitindo que o ClickUp Brain indexe o catálogo inteiro.
 *
 * Uso:  node scripts/build-clickup-brain-pack.mjs
 *
 * Comportamento:
 * - Lê `skills/registry.json` para ordenação e metadados (domínio/status);
 *   se ausente, usa os diretórios de `skills/` em ordem alfabética.
 * - Concatena o SKILL.md de cada skill e, se existir, cada arquivo de
 *   `modules/*.md`, com âncoras e índice navegável.
 * - Sem dependências externas (node:fs / node:path).
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const SRC = "skills";
const OUT_DIR = "dist";
const OUT_FILE = join(OUT_DIR, "clickup-brain-pack.md");

if (!existsSync(SRC)) {
  console.error(`[pack] diretório de origem não encontrado: ${SRC}`);
  process.exit(1);
}

/** @type {{id: string, domain?: string, status?: string}[]} */
let skills = [];
const registryPath = join(SRC, "registry.json");
if (existsSync(registryPath)) {
  const registry = JSON.parse(readFileSync(registryPath, "utf8"));
  skills = registry.skills.map((s) => ({
    id: s.id,
    domain: s.domain,
    status: s.status,
  }));
} else {
  skills = readdirSync(SRC, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => ({ id: e.name }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

const sections = [];
const tocLines = [];
let included = 0;

for (const skill of skills) {
  const skillDir = join(SRC, skill.id);
  const skillFile = join(skillDir, "SKILL.md");
  if (!existsSync(skillFile)) {
    console.warn(`[pack] aviso: ${skillFile} não encontrado; pulando.`);
    continue;
  }
  included += 1;

  const meta = [
    skill.domain ? `domínio: ${skill.domain}` : null,
    skill.status ? `status: ${skill.status}` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  tocLines.push(`- [${skill.id}](#skill-${skill.id})${meta ? ` — ${meta}` : ""}`);

  const parts = [
    `<a id="skill-${skill.id}"></a>`,
    `\n---\n`,
    `<!-- skill: ${skill.id}${meta ? ` (${meta})` : ""} -->`,
    readFileSync(skillFile, "utf8").trim(),
  ];

  const modulesDir = join(skillDir, "modules");
  if (existsSync(modulesDir)) {
    const moduleFiles = readdirSync(modulesDir)
      .filter((f) => f.endsWith(".md"))
      .sort((a, b) => a.localeCompare(b));
    for (const file of moduleFiles) {
      parts.push(
        `\n<!-- módulo: ${skill.id}/${file} -->\n`,
        readFileSync(join(modulesDir, file), "utf8").trim(),
      );
    }
  }

  sections.push(parts.join("\n"));
}

const header = [
  "# ⚡ Q1 Agent Stack — ClickUp Brain Skill Pack",
  "",
  `> Documento gerado por \`scripts/build-clickup-brain-pack.mjs\`. Não editar manualmente.`,
  `> Skills incluídas: ${included}. Fonte canônica: repositório GitLab \`Q1digital/q1-agent-stack\`, diretório \`skills/\`.`,
  "> Skills com status diferente de 'validated' devem ser tratadas como rascunho.",
  "",
  "## Como usar no ClickUp",
  "1. Crie um Doc no ClickUp e cole este conteúdo (ou importe o arquivo).",
  "2. O ClickUp Brain passa a indexar todas as skills nas respostas do chat.",
  "3. Para uso direto, copie o bloco de prompt da skill desejada.",
  "",
  "## Índice",
  ...tocLines,
].join("\n");

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_FILE, `${header}\n${sections.join("\n\n")}\n`);

console.log(`[pack] ${included} skills empacotadas em ${OUT_FILE}`);
