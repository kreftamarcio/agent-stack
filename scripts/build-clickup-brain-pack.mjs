#!/usr/bin/env node
/**
 * Empacota o ecossistema cognitivo completo do Q1 Agent Stack em um único
 * documento Markdown (`dist/clickup-brain-pack.md`) pronto para ser publicado
 * como Doc no ClickUp — o cérebro-mestre que o ClickUp Brain indexa.
 *
 * Conteúdo: 32 skills (com todos os módulos) + 7 personas de `agents/`.
 *
 * Uso:  node scripts/build-clickup-brain-pack.mjs
 *
 * Comportamento:
 * - Lê `skills/registry.json` para ordenação e metadados (domínio/status);
 *   se ausente, usa os diretórios de `skills/` em ordem alfabética.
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

const SKILLS_SRC = "skills";
const AGENTS_SRC = existsSync(".agents/personas") ? ".agents/personas" : (existsSync("agents") ? "agents" : ".agents/personas");
const OUT_DIR = "dist";
const OUT_FILE = join(OUT_DIR, "clickup-brain-pack.md");

if (!existsSync(SKILLS_SRC)) {
  console.error(`[pack] diretório de origem não encontrado: ${SKILLS_SRC}`);
  process.exit(1);
}

/** @type {{id: string, domain?: string, status?: string}[]} */
let skills = [];
const registryPath = join(SKILLS_SRC, "registry.json");
if (existsSync(registryPath)) {
  const registry = JSON.parse(readFileSync(registryPath, "utf8"));
  skills = registry.skills.map((s) => ({
    id: s.id,
    domain: s.domain,
    status: s.status,
    path: s.path,
  }));
} else {
  skills = readdirSync(SKILLS_SRC, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => ({ id: e.name }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

const sections = [];
const tocSkills = [];
const tocPersonas = [];
let includedSkills = 0;
let includedModules = 0;
let includedPersonas = 0;

// --- Skills + módulos ---
for (const skill of skills) {
  const skillFile = skill.path ? join(process.cwd(), skill.path) : join(SKILLS_SRC, skill.id, "SKILL.md");
  const skillDir = skill.path ? join(process.cwd(), skill.path.replace(/\/[^/]+$/, "")) : join(SKILLS_SRC, skill.id);
  
  if (!existsSync(skillFile)) {
    console.warn(`[pack] aviso: ${skillFile} não encontrado; pulando.`);
    continue;
  }
  includedSkills += 1;

  const meta = [
    skill.domain ? `domínio: ${skill.domain}` : null,
    skill.status ? `status: ${skill.status}` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  tocSkills.push(
    `- [${skill.id}](#skill-${skill.id})${meta ? ` — ${meta}` : ""}`,
  );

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
      includedModules += 1;
      parts.push(
        `\n<!-- módulo: ${skill.id}/${file} -->\n`,
        readFileSync(join(modulesDir, file), "utf8").trim(),
      );
    }
  }

  sections.push(parts.join("\n"));
}

// --- Personas (agents/) ---
if (existsSync(AGENTS_SRC)) {
  const personaFiles = readdirSync(AGENTS_SRC)
    .filter((f) => f.endsWith(".md"))
    .sort((a, b) => a.localeCompare(b));
  for (const file of personaFiles) {
    includedPersonas += 1;
    const id = file.replace(/\.md$/, "");
    tocPersonas.push(`- [${id}](#persona-${id})`);
    sections.push(
      [
        `<a id="persona-${id}"></a>`,
        `\n---\n`,
        `<!-- persona: ${id} -->`,
        readFileSync(join(AGENTS_SRC, file), "utf8").trim(),
      ].join("\n"),
    );
  }
} else {
  console.warn(`[pack] aviso: diretório ${AGENTS_SRC}/ não encontrado; personas puladas.`);
}

const header = [
  "# 🧠 Q1 AGENT STACK — CÉREBRO-MESTRE (ClickUp Brain Pack)",
  "",
  "> Este documento é o cérebro central do Q1 Agent Stack para o ClickUp Brain.",
  "> Gerado por `scripts/build-clickup-brain-pack.mjs`. Não editar manualmente.",
  `> Conteúdo: ${includedSkills} skills, ${includedModules} módulos e ${includedPersonas} personas.`,
  "> Fonte canônica: repositório GitLab `Q1digital/q1-agent-stack` (`skills/` e `agents/`).",
  "> Skills com status diferente de 'validated' devem ser tratadas como rascunho.",
  "",
  "## Como usar no ClickUp",
  "1. Crie um Doc no ClickUp e cole este conteúdo (ou importe o arquivo).",
  "2. O ClickUp Brain passa a indexar todo o ecossistema nas respostas do chat.",
  "3. Para uso direto, copie o bloco de prompt da skill ou persona desejada.",
  "",
  "## 🚀 Hugging Face AI Hub & Modelos Serverless",
  "- **Portal & Space Live:** https://mkfdev12-q1-agent-stack.static.hf.space",
  "- **Armazenamento S3:** https://s3.hf.co/mkfdev12 (Bucket: q1-storage)",
  "- **Endpoints REST:** `/api/ai/auth`, `/api/ai/infer`, `/api/ai/models/huggingface`",
  "- **Modelos Homologados:** bert-base-uncased (fill-mask), all-MiniLM-L6-v2 (similaridade), all-mpnet-base-v2 (embeddings), bart-large-mnli (classificação zero-shot), distilbert-base-uncased-finetuned-sst-2-english (sentimento).",
  "",
  "## Índice — Skills",
  ...tocSkills,
  "",
  "## Índice — Personas (agents/)",
  ...tocPersonas,
].join("\n");

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_FILE, `${header}\n${sections.join("\n\n")}\n`);

console.log(
  `[pack] ${includedSkills} skills, ${includedModules} módulos e ${includedPersonas} personas empacotados em ${OUT_FILE}`,
);
