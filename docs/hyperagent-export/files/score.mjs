#!/usr/bin/env node
// Busca o conteúdo de cada SKILL.md descoberto e pontua com os mesmos critérios dos gates do Eixo B.
// Sinais medidos no ARQUIVO (não em popularidade): frontmatter válido, descrição discriminante,
// procedimento executável, limitações declaradas, caso de recusa, licença.
// Somente leitura. Usa o orçamento core (5.000/h).
import fs from 'node:fs';

const TOKEN = process.env.GITHUB_TOKEN;
const DIR = '/agent/workspace/skill-harvest/data';
const CONC = Number(process.env.CONC ?? 10);
const LIMIT = Number(process.env.LIMIT ?? 9999);

const recs = fs.readFileSync(`${DIR}/discovered.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).slice(0, LIMIT);

// Frontmatter YAML raso (mesma lógica do harness de gates)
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

// Boilerplate conhecido: frases que aparecem em massa em skills geradas por template
const BOILERPLATE = [
  /protocolo can[oô]nico e formalizado/i,
  /use this skill when(ever)? (you|the user)/i,
  /this skill (helps|allows) you to/i,
  /ative esta skill quando a tarefa envolver/i,
];

async function blob(repo, sha) {
  const res = await fetch(`https://api.github.com/repos/${repo}/git/blobs/${sha}`, {
    headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'q1-skill-harvester/1.0' },
  });
  if (!res.ok) return null;
  const j = await res.json();
  if (j.encoding !== 'base64' || !j.content) return null;
  return Buffer.from(j.content, 'base64').toString('utf8');
}

function score(md, rec) {
  const fm = parseFrontmatter(md);
  const body = fm.body ?? md;
  const d = fm.fields.description ?? '';
  const s = {};
  // 1. frontmatter mínimo válido
  s.frontmatter = fm.present && !!fm.fields.name && !!d ? 1 : 0;
  // 2. descrição substantiva e não-boilerplate
  s.descricao = d.split(/\s+/).length >= 12 && !BOILERPLATE.some((r) => r.test(d)) ? 1 : 0;
  // 3. procedimento executável: bloco de código com comando real
  s.executavel = /```[\s\S]*?(\$ |npm |node |python|pytest|curl |git |npx |uv |bash)/.test(body) ? 1 : 0;
  // 4. limitações / não-implementado declarados
  s.limitacoes = /##+\s*(limita|limitations|constraints|known issues|not implemented|n[aã]o implementado|caveats)/i.test(body) ? 1 : 0;
  // 5. caso de recusa / quando NÃO usar
  s.recusa = /(when not to|do not use|n[aã]o (use|invocar)|quando n[aã]o|avoid using|refuse|reject)/i.test(body) ? 1 : 0;
  // 6. licença declarada
  s.licenca = /^(mit|apache|bsd|isc|mpl|gpl|agpl|cc)/i.test(fm.fields.license ?? '') ? 1 : 0;
  // 7. estrutura: múltiplas seções
  s.estrutura = (body.match(/^##+\s/gm) ?? []).length >= 3 ? 1 : 0;
  // 8. referencia arquivos/scripts próprios
  s.recursos = /(scripts?\/|reference\.md|examples?\.md|\.py\b|\.mjs\b|\.ts\b)/.test(body) ? 1 : 0;
  const total = Object.values(s).reduce((a, b) => a + b, 0);
  return { ...rec, nome: fm.fields.name ?? null, descricao: d.slice(0, 150), licenca: fm.fields.license ?? null, bytes: md.length, sinais: s, total };
}

const out = [];
let erros = 0;
for (let i = 0; i < recs.length; i += CONC) {
  const lote = recs.slice(i, i + CONC);
  const res = await Promise.all(lote.map(async (r) => {
    try { const md = await blob(r.repo, r.sha); return md ? score(md, r) : null; } catch { return null; }
  }));
  for (const x of res) { if (x) out.push(x); else erros++; }
  if (i % 100 === 0) process.stderr.write(`  ${i + lote.length}/${recs.length}\n`);
}

out.sort((a, b) => b.total - a.total || a.bytes - b.bytes);
fs.writeFileSync(`${DIR}/scored.jsonl`, out.map((o) => JSON.stringify(o)).join('\n'));

const dist = {}; for (const o of out) dist[o.total] = (dist[o.total] ?? 0) + 1;
const sinaisAgg = {}; for (const o of out) for (const [k, v] of Object.entries(o.sinais)) sinaisAgg[k] = (sinaisAgg[k] ?? 0) + v;

console.log(JSON.stringify({
  pontuados: out.length, erros_de_fetch: erros,
  distribuicao_por_nota: dist,
  quantos_passam_em_cada_sinal: sinaisAgg,
  nota_8: out.filter((o) => o.total === 8).length,
  nota_7_ou_mais: out.filter((o) => o.total >= 7).length,
  arquivo: `${DIR}/scored.jsonl`,
}, null, 2));

console.log('\n=== TOP 15 (por sinais medidos no arquivo, não por popularidade) ===');
for (const o of out.slice(0, 15)) {
  console.log(`[${o.total}/8] ${o.repo}  ${o.path}`);
  console.log(`        nome: ${o.nome ?? '(sem name)'} | licença: ${o.licenca ?? '-'} | ${o.bytes} bytes`);
  console.log(`        ${o.descricao.replace(/\s+/g, ' ').slice(0, 120)}`);
}
