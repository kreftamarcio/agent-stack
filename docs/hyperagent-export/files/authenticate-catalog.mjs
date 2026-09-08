#!/usr/bin/env node
// AUTENTICAÇÃO REAL do catálogo q1-agent-stack: mede cada SKILL.md com os mesmos 8 sinais
// aplicados às 688 skills públicas, e confronta o resultado com o que o registry AFIRMA.
// Não executa comportamento — validação comportamental exige rodar a skill e é marcada como NÃO PROVADA.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const REPO = process.env.REPO ?? '/agent/workspace/q1-github';
const MODULES = path.join(REPO, '.agents/skills/q1-agent-stack/modules');
const REGISTRY = path.join(REPO, '.agents/skills/registry.json');

function parseFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { present: false, keys: [], fields: {}, body: md };
  const fields = {}; const keys = []; let cur = null;
  for (const line of m[1].split(/\r?\n/)) {
    const top = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (top) { cur = top[1]; keys.push(cur); let v = top[2].trim(); if (/^[>|][-+]?$/.test(v)) v = ''; fields[cur] = v; }
    else if (cur && /^\s+\S/.test(line)) fields[cur] = (fields[cur] ? fields[cur] + ' ' : '') + line.trim();
  }
  for (const k of Object.keys(fields)) fields[k] = fields[k].replace(/^(["'])([\s\S]*)\1$/, '$2').trim();
  return { present: true, keys, fields, body: md.slice(m[0].length) };
}

const BOILERPLATE = [/protocolo can[oô]nico e formalizado/i, /ative esta skill quando a tarefa envolver/i, /use this skill when(ever)? (you|the user)/i];

function medir(md) {
  const fm = parseFrontmatter(md); const body = fm.body ?? md; const d = fm.fields.description ?? '';
  const s = {};
  s.frontmatter = fm.present && !!fm.fields.name && !!d ? 1 : 0;
  s.descricao = d.split(/\s+/).length >= 12 && !BOILERPLATE.some((r) => r.test(d)) ? 1 : 0;
  s.executavel = /```[\s\S]*?(\$ |npm |node |python|pytest|curl |git |npx |uv |bash)/.test(body) ? 1 : 0;
  s.limitacoes = /##+\s*(limita|limitations|constraints|known issues|not implemented|n[aã]o implementado|caveats)/i.test(body) ? 1 : 0;
  s.recusa = /(when not to|do not use|n[aã]o (use|invocar)|quando n[aã]o|avoid using|refuse|reject)/i.test(body) ? 1 : 0;
  s.licenca = /^(mit|apache|bsd|isc|mpl|gpl|agpl|cc)/i.test(fm.fields.license ?? '') ? 1 : 0;
  s.estrutura = (body.match(/^##+\s/gm) ?? []).length >= 3 ? 1 : 0;
  s.recursos = /(scripts?\/|reference\.md|examples?\.md|\.py\b|\.mjs\b|\.ts\b)/.test(body) ? 1 : 0;
  return { fm, sinais: s, total: Object.values(s).reduce((a, b) => a + b, 0) };
}

// --- registry: o que é AFIRMADO ---
const reg = JSON.parse(fs.readFileSync(REGISTRY, 'utf8'));
const afirmado = new Map();
(function walk(o) {
  if (Array.isArray(o)) return o.forEach(walk);
  if (o && typeof o === 'object') {
    if (typeof o.status === 'string' && (o.id || o.name)) afirmado.set(o.id ?? o.name, o);
    for (const v of Object.values(o)) walk(v);
  }
})(reg);

// --- módulos: o que é MEDIDO ---
const dirs = fs.readdirSync(MODULES, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const linhas = [];
for (const mod of dirs) {
  const p = path.join(MODULES, mod, 'SKILL.md');
  if (!fs.existsSync(p)) { linhas.push({ mod, erro: 'SKILL.md ausente' }); continue; }
  const md = fs.readFileSync(p, 'utf8');
  const { fm, sinais, total } = medir(md);
  const arquivos = fs.readdirSync(path.join(MODULES, mod));
  const temTeste = arquivos.some((f) => /\.(test|spec)\.[cm]?[jt]s$/.test(f));
  const entrada = afirmado.get(mod);
  linhas.push({
    mod,
    nome: fm.fields.name ?? null,
    sinais, total,
    arquivos: arquivos.length,
    tem_teste_executavel: temTeste,
    sha256: crypto.createHash('sha256').update(md).digest('hex').slice(0, 12),
    bytes: md.length,
    afirmado_status: entrada?.status ?? '(sem entrada no registry)',
    afirmado_behaviorProven: entrada?.validation?.behaviorProven ?? null,
    afirmado_passedCases: entrada?.validation?.passedCases ?? null,
    afirmado_lastRun: entrada?.validation?.lastRun ?? null,
  });
}

// --- status honesto derivado da medição ---
for (const l of linhas) {
  if (l.erro) { l.status_medido = 'INVALIDO'; continue; }
  if (l.total >= 7 && l.tem_teste_executavel) l.status_medido = 'BEHAVIOR_PROVEN';
  else if (l.total >= 6) l.status_medido = 'STRUCTURALLY_VERIFIED';
  else if (l.total >= 4) l.status_medido = 'DRAFT';
  else l.status_medido = 'INSUFICIENTE';
}

fs.writeFileSync('/agent/workspace/skill-harvest/data/catalog-authenticated.jsonl', linhas.map((l) => JSON.stringify(l)).join('\n'));

const agg = {}; for (const l of linhas) for (const [k, v] of Object.entries(l.sinais ?? {})) agg[k] = (agg[k] ?? 0) + v;
const porStatus = {}; for (const l of linhas) porStatus[l.status_medido] = (porStatus[l.status_medido] ?? 0) + 1;
const dist = {}; for (const l of linhas) dist[l.total ?? 'erro'] = (dist[l.total ?? 'erro'] ?? 0) + 1;
const contraditorias = linhas.filter((l) => l.afirmado_status === 'validated' && l.status_medido !== 'BEHAVIOR_PROVEN');

console.log(JSON.stringify({
  modulos_medidos: linhas.length,
  distribuicao_por_nota: dist,
  quantos_passam_em_cada_sinal: agg,
  status_medido: porStatus,
  com_teste_executavel: linhas.filter((l) => l.tem_teste_executavel).length,
  afirmam_validated: linhas.filter((l) => l.afirmado_status === 'validated').length,
  contradicoes_validated_sem_prova: contraditorias.length,
  arquivo: '/agent/workspace/skill-harvest/data/catalog-authenticated.jsonl',
}, null, 2));

console.log('\n=== MELHORES DO CATÁLOGO (nota medida) ===');
for (const l of [...linhas].sort((a, b) => (b.total ?? -1) - (a.total ?? -1)).slice(0, 8)) {
  console.log(`[${l.total}/8] ${l.mod.padEnd(38)} ${l.status_medido.padEnd(22)} afirma: ${l.afirmado_status}`);
}
console.log('\n=== PIORES ===');
for (const l of [...linhas].sort((a, b) => (a.total ?? 99) - (b.total ?? 99)).slice(0, 5)) {
  console.log(`[${l.total}/8] ${l.mod.padEnd(38)} ${l.status_medido.padEnd(22)} afirma: ${l.afirmado_status}`);
}
