import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { abs, read, fmtList } from '../lib/util.mjs';

const wfDir = abs('.github/workflows');
const workflows = fs.existsSync(wfDir) ? fs.readdirSync(wfDir).filter((f) => /\.ya?ml$/.test(f)).map((f) => `.github/workflows/${f}`) : [];
console.log(`# workflows=${workflows.length}: ${workflows.join(', ') || '(nenhum)'}`);

test('B11a github-workflow-hardening: toda action em uses: deve estar pinada por SHA de 40 hex, não por tag', () => {
  const hits = [];
  for (const w of workflows) read(w).split('\n').forEach((l, i) => { const m = l.match(/uses:\s*([^\s#]+)/); if (m && !/@[0-9a-f]{40}\b/.test(m[1]) && !m[1].startsWith('./')) hits.push(`${w}:${i + 1}: ${m[1]}`); });
  if (hits.length) assert.fail(`${hits.length} action(s) por tag mutável — supply chain sem pin:\n    ${fmtList(hits)}`);
});

test('B11b github-workflow-hardening: todo workflow precisa de bloco permissions: explícito (least privilege)', () => {
  const sem = workflows.filter((w) => !/^\s*permissions:/m.test(read(w)));
  if (sem.length) assert.fail(`${sem.length} workflow(s) sem permissions: — o token herda o default do repositório:\n    ${fmtList(sem)}`);
});

test('B11c github-workflow-hardening: proibido npm ci com fallback para npm install (o lockfile vira decoração)', () => {
  const hits = [];
  for (const w of workflows) read(w).split('\n').forEach((l, i) => { if (/npm ci\s*\|\|/.test(l)) hits.push(`${w}:${i + 1}: ${l.trim()}`); });
  if (hits.length) assert.fail(`${hits.length} fallback(s) que reescrevem o lock em caso de divergência:\n    ${fmtList(hits)}`);
});

test('B11d github-workflow-hardening: workflow disparado por issues/issue_comment não pode expor secrets além de GITHUB_TOKEN', () => {
  const hits = [];
  for (const w of workflows) {
    const t = read(w);
    if (!/^\s*(issues|issue_comment):/m.test(t)) continue;
    const secrets = [...t.matchAll(/secrets\.([A-Z0-9_]+)/g)].map((m) => m[1]).filter((s) => s !== 'GITHUB_TOKEN');
    if (secrets.length) hits.push(`${w}: gatilho issues/issue_comment + secrets ${[...new Set(secrets)].join(', ')}`);
  }
  if (hits.length) assert.fail(`${hits.length} workflow(s) expõem secrets privilegiados a um job que qualquer comentário em issue dispara:\n    ${fmtList(hits)}`);
});
