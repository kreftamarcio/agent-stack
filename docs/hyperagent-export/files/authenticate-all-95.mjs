#!/usr/bin/env node
// AUTENTICAÇÃO DAS 95 UNIDADES: 58 SKILL.md de topo + 37 sub-módulos aninhados.
// Instrumento adaptado por tipo — sub-módulo é arquivo de conteúdo, não SKILL.md; não se cobra frontmatter dele.
// Veredito por unidade: MANTER ou ELIMINAR, com o motivo medido.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const REPO = '/agent/workspace/q1-github';
const MODULES = path.join(REPO, '.agents/skills/q1-agent-stack/modules');
const BOILERPLATE = [/protocolo can[oô]nico e formalizado/i, /ative esta skill quando a tarefa envolver/i, /utilize em fluxos de execu[çc][ãa]o aut[oô]noma onde garantias determin[íi]sticas/i];

function fm(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { present: false, fields: {}, body: md };
  const f = {}; let cur = null;
  for (const line of m[1].split(/\r?\n/)) {
    const t = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (t) { cur = t[1]; f[cur] = t[2].trim(); }
    else if (cur && /^\s+\S/.test(line)) f[cur] = (f[cur] ? f[cur] + ' ' : '') + line.trim();
  }
  return { present: true, fields: f, body: md.slice(m[0].length) };
}

const unidades = [];
for (const mod of fs.readdirSync(MODULES, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  const base = path.join(MODULES, mod);
  (function walk(dir, rel) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { walk(p, path.posix.join(rel, e.name)); continue; }
      if (!e.name.endsWith('.md')) continue;
      const md = fs.readFileSync(p, 'utf8');
      const tipo = e.name === 'SKILL.md' && rel === '' ? 'TOPO' : 'ANINHADO';
      const F = fm(md);
      const body = F.body;
      const palavras = body.split(/\s+/).filter(Boolean).length;
      const heads = (body.match(/^#{2,}\s/gm) ?? []).length;
      const blocos = (body.match(/```/g) ?? []).length / 2;
      const comandos = /```[\s\S]*?(\$ |npm |node |python|pytest|curl |git |npx |bash)/.test(body);
      const tabelas = (body.match(/^\|.+\|$/gm) ?? []).length;
      const listas = (body.match(/^\s*[-*]\s+\S/gm) ?? []).length;
      const bp = BOILERPLATE.filter((r) => r.test(md)).length;
      unidades.push({
        id: rel ? `${mod}/${rel}/${e.name}` : `${mod}/${e.name}`,
        mod, tipo, arquivo: e.name,
        bytes: md.length, palavras, secoes: heads, blocos, tabelas, listas, comandos,
        frases_molde: bp,
        desc: (F.fields.description ?? '').replace(/\s+/g, ' ').slice(0, 90),
        hash: crypto.createHash('sha256').update(body.replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 16),
      });
    }
  })(base, '');
}

// duplicatas exatas de corpo
const porHash = new Map();
for (const u of unidades) { if (!porHash.has(u.hash)) porHash.set(u.hash, []); porHash.get(u.hash).push(u.id); }
for (const u of unidades) u.duplicata_de = porHash.get(u.hash).length > 1 ? porHash.get(u.hash).filter((x) => x !== u.id) : null;

// veredito: substância medida, não formato
for (const u of unidades) {
  const motivos = [];
  if (u.duplicata_de) motivos.push(`corpo idêntico a ${u.duplicata_de.join(', ')}`);
  if (u.palavras < 120) motivos.push(`só ${u.palavras} palavras`);
  if (u.frases_molde) motivos.push(`${u.frases_molde} frase(s)-molde`);
  if (!u.comandos && u.tabelas === 0 && u.palavras < 400) motivos.push('sem comando, sem tabela e curto');
  // substância: comando executável OU tabela densa OU volume real de conteúdo estruturado
  const substancia = u.comandos || u.tabelas >= 6 || (u.palavras >= 400 && u.secoes >= 3);
  u.veredito = substancia && !u.duplicata_de ? 'MANTER' : 'ELIMINAR';
  u.motivo = u.veredito === 'MANTER'
    ? [u.comandos && 'tem comando executável', u.tabelas >= 6 && `tabela com ${u.tabelas} linhas`, u.palavras >= 400 && `${u.palavras} palavras em ${u.secoes} seções`].filter(Boolean).join(' + ')
    : (motivos.join('; ') || 'sem substância medida');
}

fs.writeFileSync('/agent/workspace/skill-harvest/data/unidades-95.jsonl', unidades.map((u) => JSON.stringify(u)).join('\n'));

const porTipo = {}; for (const u of unidades) { porTipo[u.tipo] ??= { MANTER: 0, ELIMINAR: 0 }; porTipo[u.tipo][u.veredito]++; }
const manter = unidades.filter((u) => u.veredito === 'MANTER');
const eliminar = unidades.filter((u) => u.veredito === 'ELIMINAR');
// módulos que perdem TUDO
const porMod = {}; for (const u of unidades) { porMod[u.mod] ??= { total: 0, manter: 0 }; porMod[u.mod].total++; if (u.veredito === 'MANTER') porMod[u.mod].manter++; }
const modsVazios = Object.entries(porMod).filter(([, v]) => v.manter === 0).map(([m]) => m);
const modsParciais = Object.entries(porMod).filter(([, v]) => v.manter > 0 && v.manter < v.total).map(([m, v]) => `${m} (${v.manter}/${v.total})`);

console.log(JSON.stringify({
  unidades_totais: unidades.length,
  por_tipo: porTipo,
  manter: manter.length, eliminar: eliminar.length,
  duplicatas_exatas: unidades.filter((u) => u.duplicata_de).length,
  modulos_que_perdem_tudo: modsVazios.length,
  modulos_parciais: modsParciais.length,
  bytes_eliminados: eliminar.reduce((s, u) => s + u.bytes, 0),
  arquivo: '/agent/workspace/skill-harvest/data/unidades-95.jsonl',
}, null, 2));

console.log('\n=== MANTER (unidades com substância medida) ===');
for (const u of manter.sort((a, b) => b.palavras - a.palavras)) console.log(`  [${u.tipo}] ${u.id.padEnd(58)} ${String(u.palavras).padStart(5)}p  ${u.motivo}`);

console.log('\n=== MÓDULOS QUE PERDEM TODAS AS UNIDADES (diretório inteiro sai) ===');
console.log(modsVazios.join(', '));

console.log('\n=== MÓDULOS PARCIAIS (parte fica, parte sai) ===');
console.log(modsParciais.join(' | ') || 'nenhum');
