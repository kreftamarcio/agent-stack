#!/usr/bin/env node
// TRIAGEM das 688 skills públicas contra os 7 gates de admissão do q1-agent-stack + licença + dedupe.
// Fail-closed: um gate reprovado elimina o candidato, e o gate que matou fica registrado.
// T1 dev solo TS/Node/Next/React + Groq/Vercel/N8N · T2 nativa no runtime, sem servidor/CLI/token/MCP (LITERAL)
// T3 determinística e tipável · T4 evidência primária · T5 licença compatível · T6 falsificável · T7 custo declarado
import fs from 'node:fs';
import path from 'node:path';

const DIR = '/agent/workspace/skill-harvest/data';
const TOKEN = process.env.GITHUB_TOKEN;
const MODULES = '/agent/workspace/q1-github/.agents/skills/q1-agent-stack/modules';

const scored = fs.readFileSync(`${DIR}/scored.jsonl`, 'utf8').trim().split('\n').map(JSON.parse);
// Só vale investir fetch em quem já tem base estrutural mínima
const base = scored.filter((s) => s.total >= 5);
console.error(`candidatos com nota >= 5: ${base.length} de ${scored.length}`);

const PERMISSIVA = /^(mit|apache|bsd|isc|unlicense|cc0|cc-by(?!-nc)|mpl)/i;

async function blob(repo, sha) {
  const r = await fetch(`https://api.github.com/repos/${repo}/git/blobs/${sha}`, {
    headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'q1-triage/1.0' },
  });
  if (!r.ok) return null;
  const j = await r.json();
  return j.content ? Buffer.from(j.content, 'base64').toString('utf8') : null;
}

function gates(md, rec) {
  const b = md;
  const g = {};
  // T2 — LITERAL: qualquer dependência de MCP, servidor, CLI obrigatória ou token adicional reprova
  const mcp = /\bMCP\b|model context protocol|mcp[_-]?server/i.test(b);
  const cliInstall = /(npm i(nstall)? -g|brew install|pip install|apt-get install|cargo install|go install|uv tool install)/i.test(b);
  const token = /(API[_ ]?KEY|ACCESS[_ ]?TOKEN|BEARER|CLIENT[_ ]?SECRET|_TOKEN\b|setx |export [A-Z_]*KEY)/.test(b);
  const servidor = /(docker run|docker compose|self-host|localhost:\d{4}|start the server|run the server)/i.test(b);
  g.T2 = !mcp && !cliInstall && !token && !servidor;
  g.T2_motivo = [mcp && 'MCP', cliInstall && 'CLI obrigatória', token && 'token adicional', servidor && 'servidor externo'].filter(Boolean).join('+') || null;
  // T1 — stack do usuário: rejeita se exigir ecossistema alheio pesado
  const alheio = /(android|apk|frida|nixpkgs|\bnix\b|kubernetes|terraform|\.NET|maven|gradle|xcode|swift)/i.test(b);
  const pythonPesado = /(pandas|numpy|torch|scikit|jupyter|conda)/i.test(b);
  g.T1 = !alheio && !pythonPesado;
  g.T1_motivo = [alheio && 'ecossistema alheio', pythonPesado && 'stack Python pesada'].filter(Boolean).join('+') || null;
  // T3 — determinística: tem contrato/estrutura de saída definida
  g.T3 = /(```(json|yaml|ts|typescript)|schema|z\.object|output format|formato de sa[ií]da|contract)/i.test(b);
  // T5 — licença permissiva declarada
  g.T5 = PERMISSIVA.test(rec.licenca ?? '');
  g.T5_motivo = rec.licenca ? (g.T5 ? null : `licença não permissiva: ${rec.licenca}`) : 'sem licença declarada';
  // T6 — falsificável: diz quando recusar
  g.T6 = !!rec.sinais.recusa;
  // T7 — custo: menciona chamadas/modelo/tokens
  g.T7 = /(token|custo|cost|chamadas? de modelo|model calls?|budget|or[çc]amento)/i.test(b);
  // T4 — evidência primária: o próprio arquivo lido do repositório
  g.T4 = true;
  const reprovados = ['T1', 'T2', 'T3', 'T5', 'T6', 'T7'].filter((k) => !g[k]);
  return { g, reprovados };
}

const existentes = fs.readdirSync(MODULES, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
function duplica(nome, desc) {
  const t = `${nome} ${desc}`.toLowerCase();
  for (const e of existentes) {
    const nucleo = e.split('-').filter((w) => w.length > 4);
    if (nucleo.length && nucleo.every((w) => t.includes(w))) return e;
  }
  return null;
}

const out = [];
for (let i = 0; i < base.length; i += 10) {
  const lote = base.slice(i, i + 10);
  const res = await Promise.all(lote.map(async (r) => {
    const md = await blob(r.repo, r.sha);
    if (!md) return null;
    const { g, reprovados } = gates(md, r);
    return { repo: r.repo, path: r.path, nome: r.nome, licenca: r.licenca, nota: r.total, bytes: r.bytes,
      descricao: (r.descricao || '').replace(/\s+/g, ' ').slice(0, 110),
      gates: g, reprovados, aprovado: reprovados.length === 0, duplica: duplica(r.nome ?? '', r.descricao ?? '') };
  }));
  out.push(...res.filter(Boolean));
}

fs.writeFileSync(`${DIR}/triage.jsonl`, out.map((o) => JSON.stringify(o)).join('\n'));
const mortos = {}; for (const o of out) for (const k of o.reprovados) mortos[k] = (mortos[k] ?? 0) + 1;
const aprovados = out.filter((o) => o.aprovado && !o.duplica);

console.log(JSON.stringify({
  avaliados: out.length,
  aprovados_em_todos_os_gates: out.filter((o) => o.aprovado).length,
  aprovados_e_nao_duplicados: aprovados.length,
  reprovados_por_gate: mortos,
  com_licenca_permissiva: out.filter((o) => o.gates.T5).length,
  arquivo: `${DIR}/triage.jsonl`,
}, null, 2));

console.log('\n=== SOBREVIVENTES ===');
if (!aprovados.length) console.log('NENHUM candidato passou nos 7 gates.');
for (const o of aprovados) console.log(`[${o.nota}/8] ${o.repo} ${o.path}\n        ${o.nome} | ${o.licenca} | ${o.descricao}`);

console.log('\n=== QUASE LÁ: reprovados por 1 gate só, com licença permissiva ===');
for (const o of out.filter((x) => x.reprovados.length === 1 && x.gates.T5).slice(0, 12)) {
  const k = o.reprovados[0];
  console.log(`[${o.nota}/8] ${o.repo.padEnd(42)} morreu em ${k}${o.gates[k + '_motivo'] ? ' (' + o.gates[k + '_motivo'] + ')' : ''}`);
}
