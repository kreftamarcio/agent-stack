import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { abs, read, exists, readJson, REGISTRY, listModuleDirs, registryEntries, fmtList } from '../lib/util.mjs';

const UMBRELLA_IDS = new Set(['q1-agent-stack']); // entrada guarda-chuva do registry, não é módulo

function claimsIn(rel) {
  if (!exists(rel)) return [];
  const out = [];
  const lines = read(rel).split(/\r?\n/);
  const patterns = [
    /(\d{1,3})\+?\s*skills?\b/gi,
    /skills?\s+can[oô]nicas?[^0-9\n]{0,20}(\d{1,3})/gi,
    /total de skills[^0-9\n]{0,40}(\d{1,3})/gi,
  ];
  lines.forEach((line, i) => {
    for (const re of patterns) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(line))) out.push({ file: rel, line: i + 1, n: Number(m[1]), text: line.trim().slice(0, 110) });
    }
  });
  return out;
}

test('B5 count-single-source-of-truth: toda contagem de skills declarada em docs e scripts deve ser igual ao número real de módulos; registry (menos guarda-chuva) idem', () => {
  const dirs = listModuleDirs();
  const real = dirs.length;
  const reg = readJson(REGISTRY);
  const entries = registryEntries(reg).filter((e) => !UMBRELLA_IDS.has(e.id));
  const files = ['README.md', 'docs/SKILLS_MANIFEST.md', 'scripts/run-autonomous-update.mjs'];
  if (fs.existsSync(abs('docs'))) for (const f of fs.readdirSync(abs('docs'))) if (f.endsWith('.md')) files.push(`docs/${f}`);
  if (fs.existsSync(abs('scripts'))) for (const f of fs.readdirSync(abs('scripts'))) if (/\.(mjs|ts|js)$/.test(f)) files.push(`scripts/${f}`);
  const claims = [...new Set(files)].flatMap(claimsIn);
  const divergentes = claims.filter((c) => c.n !== real);
  const manifestRows = exists('docs/SKILLS_MANIFEST.md') ? read('docs/SKILLS_MANIFEST.md').split('\n').filter((l) => /^\|/.test(l) && /SKILL\.md/.test(l)).length : null;
  console.log(`# módulos reais=${real} registry(sem guarda-chuva)=${entries.length} afirmações numéricas encontradas=${claims.length} divergentes=${divergentes.length} linhas de tabela no manifest=${manifestRows}`);
  const problemas = [];
  if (entries.length !== real) problemas.push(`registry tem ${entries.length} entradas (sem guarda-chuva) para ${real} módulos`);
  if (manifestRows !== null && manifestRows !== real) problemas.push(`SKILLS_MANIFEST lista ${manifestRows} linhas com SKILL.md para ${real} módulos`);
  for (const d of divergentes) problemas.push(`${d.file}:${d.line} afirma ${d.n} — "${d.text}"`);
  if (problemas.length) assert.fail(`${problemas.length} divergências de contagem (real: ${real} módulos):\n    ${fmtList(problemas, 10)}`);
});
