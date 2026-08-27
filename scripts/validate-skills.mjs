import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('../', import.meta.url);
const skillsRoot = new URL('skills/', root);
const entries = await readdir(skillsRoot, { withFileTypes: true });
const failures = [];
const names = new Set();

for (const entry of entries.filter((item) => item.isDirectory())) {
  const relativePath = join('skills', entry.name, 'SKILL.md');
  let content;

  try {
    content = await readFile(new URL(relativePath, root), 'utf8');
  } catch {
    failures.push(`${relativePath}: arquivo ausente ou ilegível`);
    continue;
  }

  const frontmatter = content.match(/^---\n([\s\S]*?)\n---\n/);
  if (!frontmatter) {
    failures.push(`${relativePath}: frontmatter YAML ausente ou inválido`);
    continue;
  }

  const name = frontmatter[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
  const description = frontmatter[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();

  if (name !== entry.name) failures.push(`${relativePath}: name deve ser ${entry.name}`);
  if (!description || description.length < 40 || description.length > 240) {
    failures.push(`${relativePath}: description deve ter entre 40 e 240 caracteres`);
  }
  if (name && names.has(name)) failures.push(`${relativePath}: name duplicado (${name})`);
  if (name) names.add(name);
  if (!content.endsWith('\n')) failures.push(`${relativePath}: newline final ausente`);
}

if (failures.length > 0) {
  console.error(failures.map((failure) => `- ${failure}`).join('\n'));
  process.exit(1);
}

console.log(`Validated ${names.size} skills.`);
