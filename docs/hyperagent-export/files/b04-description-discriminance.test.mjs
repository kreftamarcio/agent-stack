import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allSkills, words, commonPrefixLen, commonSuffixLen, bodySentences, fmtList } from '../lib/util.mjs';

// Limiares DECLARADAMENTE arbitrários, para calibração:
const SHARED_WORDS = 6; // prefixo/sufixo comum entre descrições de módulos distintos
const MIN_MODULES_FOR_TEMPLATE = 3; // frase (≥8 palavras) idêntica em N módulos = molde

const skills = allSkills().filter((s) => !s.missing && s.present);

test(`B4a description-discriminance: descrições de módulos distintos não podem compartilhar prefixo ou sufixo de ≥${SHARED_WORDS} palavras (teste do troca-nome automatizado)`, () => {
  const ws = skills.map((s) => ({ mod: s.mod, w: words(s.fields.description ?? '') }));
  const pares = [];
  for (let i = 0; i < ws.length; i++) {
    for (let j = i + 1; j < ws.length; j++) {
      const p = commonPrefixLen(ws[i].w, ws[j].w);
      const s = commonSuffixLen(ws[i].w, ws[j].w);
      if (p >= SHARED_WORDS || s >= SHARED_WORDS) {
        const trecho = p >= SHARED_WORDS ? ws[i].w.slice(0, p).join(' ') : ws[i].w.slice(ws[i].w.length - s).join(' ');
        pares.push(`${ws[i].mod} ↔ ${ws[j].mod}: "${trecho}"`);
      }
    }
  }
  console.log(`# descrições=${ws.length} pares com trecho compartilhado=${pares.length}`);
  if (pares.length) assert.fail(`${pares.length} pares de descrições compartilham ≥${SHARED_WORDS} palavras consecutivas — a descrição não discrimina o módulo:\n    ${fmtList(pares, 6)}`);
});

test(`B4b description-discriminance: nenhuma frase de ≥8 palavras (com o nome do módulo abstraído) pode repetir-se verbatim em ≥${MIN_MODULES_FOR_TEMPLATE} módulos`, () => {
  const ocorrencias = new Map();
  for (const s of skills) {
    for (const sent of new Set(bodySentences(s.body, s.mod))) {
      if (!ocorrencias.has(sent)) ocorrencias.set(sent, new Set());
      ocorrencias.get(sent).add(s.mod);
    }
  }
  const moldes = [...ocorrencias.entries()].filter(([, mods]) => mods.size >= MIN_MODULES_FOR_TEMPLATE).sort((a, b) => b[1].size - a[1].size);
  console.log(`# frases únicas=${ocorrencias.size} frases-molde (≥${MIN_MODULES_FOR_TEMPLATE} módulos)=${moldes.length}`);
  if (moldes.length) {
    assert.fail(`${moldes.length} frases repetidas verbatim em ≥${MIN_MODULES_FOR_TEMPLATE} módulos — texto gerado em molde:\n    ${fmtList(moldes.map(([s, m]) => `[${m.size} módulos] ${s.slice(0, 140)}`), 6)}`);
  }
});
