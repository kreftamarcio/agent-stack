#!/usr/bin/env node
// Gera o registry.json HONESTO: substitui os campos de validação fabricados por medição real.
// Preserva version, id, name, domain, path, guardrails e modules. Só o bloco `validation` e o `status` mudam.
import fs from 'node:fs';
import path from 'node:path';

const REPO = '/agent/workspace/q1-github';
const MODULES = path.join(REPO, '.agents/skills/q1-agent-stack/modules');
const reg = JSON.parse(fs.readFileSync(path.join(REPO, '.agents/skills/registry.json'), 'utf8'));
const medidoEm = new Date().toISOString();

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
const BOILERPLATE = [/protocolo can[oô]nico e formalizado/i, /ative esta skill quando a tarefa envolver/i];

function medir(dir) {
  const p = path.join(MODULES, dir, 'SKILL.md');
  if (!fs.existsSync(p)) return null;
  const md = fs.readFileSync(p, 'utf8');
  const F = fm(md); const b = F.body; const d = F.fields.description ?? '';
  const arquivos = fs.readdirSync(path.join(MODULES, dir));
  const s = {
    frontmatterValido: F.present && !!F.fields.name && !!d,
    descricaoDiscriminante: d.split(/\s+/).length >= 12 && !BOILERPLATE.some((r) => r.test(d)),
    procedimentoExecutavel: /```[\s\S]*?(\$ |npm |node |python|pytest|curl |git |npx |bash)/.test(b),
    limitacoesDeclaradas: /##+\s*(limita|limitations|not implemented|n[aã]o implementado|caveats)/i.test(b),
    casoDeRecusa: /(when not to|do not use|n[aã]o (use|invocar)|quando n[aã]o|avoid using)/i.test(b),
    licencaDeclarada: /^(mit|apache|bsd|isc|mpl)/i.test(F.fields.license ?? ''),
    estruturaEmSecoes: (b.match(/^##+\s/gm) ?? []).length >= 3,
    referenciaRecursos: /(scripts?\/|reference\.md|examples?\.md|\.py\b|\.mjs\b|\.ts\b)/.test(b),
  };
  const score = Object.values(s).filter(Boolean).length;
  const testeExecutavel = arquivos.some((f) => /\.(test|spec)\.[cm]?[jt]s$/.test(f));
  return { sinais: s, score, testeExecutavel, palavras: b.split(/\s+/).filter(Boolean).length };
}

let alterados = 0;
const semDiretorio = [];
for (const e of reg.skills) {
  const dir = e.id;
  const m = medir(dir);
  if (!m) { // entrada guarda-chuva q1-agent-stack, sem diretório de módulo
    semDiretorio.push(dir);
    e.status = 'umbrella';
    e.validation = {
      method: 'none',
      behaviorProven: false,
      note: 'Entrada guarda-chuva do catálogo; não corresponde a um módulo em modules/ e não é medida individualmente.',
      measuredAt: medidoEm,
    };
    alterados++;
    continue;
  }
  e.status = m.score >= 7 && m.testeExecutavel ? 'behavior_proven'
    : m.score >= 6 ? 'structurally_verified'
    : m.score >= 4 ? 'draft'
    : 'insufficient';
  e.validation = {
    method: 'static_structural_v1',
    score: m.score,
    maxScore: 8,
    signals: m.sinais,
    words: m.palavras,
    executableTestPresent: m.testeExecutavel,
    behaviorProven: false,
    behaviorProofMissing: 'Requer executar a skill contra casos adversariais e medir o resultado. Não executado.',
    measuredAt: medidoEm,
  };
  alterados++;
}

reg.generatedAt = medidoEm;
reg.validationPolicy = {
  method: 'static_structural_v1',
  description: 'Oito sinais estruturais medidos por leitura do SKILL.md. Não mede comportamento.',
  statusLadder: {
    behavior_proven: 'score >= 7 E teste executável presente no módulo',
    structurally_verified: 'score >= 6',
    draft: 'score >= 4',
    insufficient: 'score < 4',
    umbrella: 'entrada de catálogo sem módulo correspondente',
  },
  knownLimitation: 'Sinais detectados por padrão textual. A presença de uma seção não garante a qualidade do seu conteúdo.',
};

fs.mkdirSync('/agent/workspace/q1-staging', { recursive: true });
fs.writeFileSync('/agent/workspace/q1-staging/registry.json', JSON.stringify(reg, null, 2) + '\n');

const dist = {}; for (const e of reg.skills) dist[e.status] = (dist[e.status] ?? 0) + 1;
console.log(JSON.stringify({ entradas: reg.skills.length, alteradas: alterados, semDiretorio, distribuicao_de_status: dist, generatedAt: reg.generatedAt }, null, 2));
console.log('\nexemplo de entrada corrigida:');
console.log(JSON.stringify(reg.skills.find((e) => e.id === 'agent-supply-chain-security'), null, 2));
