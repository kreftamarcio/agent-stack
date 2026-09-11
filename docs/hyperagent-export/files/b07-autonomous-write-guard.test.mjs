import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { abs, read, fmtList } from '../lib/util.mjs';

const scripts = fs.existsSync(abs('scripts'))
  ? fs.readdirSync(abs('scripts')).filter((f) => /\.(mjs|js|ts|sh)$/.test(f)).map((f) => `scripts/${f}`)
  : [];
const pushers = scripts.filter((s) => /git\s+push/.test(read(s)));
const committers = scripts.filter((s) => /git\s+commit/.test(read(s)));
console.log(`# scripts=${scripts.length} com git push=${pushers.length} com git commit=${committers.length}`);

test('B7a autonomous-write-guard: nenhum script automatizado pode comitar com marcador de pular CI', () => {
  const hits = [];
  for (const s of scripts) read(s).split('\n').forEach((l, i) => { if (/\[(skip ci|ci skip|no ci|skip actions|actions skip)\]/i.test(l)) hits.push(`${s}:${i + 1}: ${l.trim().slice(0, 120)}`); });
  if (hits.length) assert.fail(`${hits.length} ocorrência(s) de marcador que pula a CI em script automatizado — o único caminho de escrita autônoma desvia dos gates:\n    ${fmtList(hits)}`);
});

test('B7b autonomous-write-guard: script que comita não pode colocar em stage os próprios scripts, a configuração de CI/plataforma ou src/', () => {
  const PROIBIDOS = ['scripts/', '.gitlab/', '.github/', 'src/', '.gitlab-ci.yml'];
  const hits = [];
  for (const s of committers) read(s).split('\n').forEach((l, i) => { for (const p of PROIBIDOS) if (new RegExp(`["'\`]${p.replace('.', '\\.')}["'\`]`).test(l)) hits.push(`${s}:${i + 1}: ${l.trim().slice(0, 100)}`); });
  if (hits.length) assert.fail(`${hits.length} caminho(s) proibido(s) no stage de um commit automatizado — o bot pode reescrever a própria CI e os próprios scripts:\n    ${fmtList(hits, 8)}`);
});

test('B7c autonomous-write-guard: script que faz git push precisa recusar explicitamente a branch padrão (main/master)', () => {
  const semGuarda = pushers.filter((s) => {
    const t = read(s);
    return !(/(main|master)[^\n]{0,100}(exit\(|throw|recus|abort|refuse)/i.test(t) || /(exit\(|throw|recus|abort|refuse)[^\n]{0,100}["'`](main|master)["'`]/i.test(t));
  });
  if (semGuarda.length) assert.fail(`${semGuarda.length} script(s) fazem git push sem nenhuma recusa explícita de main/master — a branch corrente em execução agendada É a padrão:\n    ${fmtList(semGuarda)}`);
});
