import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { abs, read, fmtList } from '../lib/util.mjs';

const pushers = fs.existsSync(abs('scripts'))
  ? fs.readdirSync(abs('scripts')).filter((f) => /\.(mjs|js|ts)$/.test(f)).map((f) => `scripts/${f}`).filter((s) => /git\s+push/.test(read(s)))
  : [];
console.log(`# scripts com git push=${pushers.length}: ${pushers.join(', ') || '(nenhum)'}`);

test('B10a circuit-breaker-presence: script autônomo que faz push precisa de kill switch por variável de ambiente', () => {
  const sem = pushers.filter((s) => !/process\.env\.[A-Z_]*(KILL|DISABLE|HALT|PAUSE|STOP|ENABLED)[A-Z_]*/.test(read(s)));
  if (sem.length) assert.fail(`${sem.length} script(s) sem kill switch — não há como parar o loop sem editar código:\n    ${fmtList(sem)}`);
});

test('B10b circuit-breaker-presence: script autônomo precisa de lista explícita de caminhos proibidos para escrita', () => {
  const sem = pushers.filter((s) => !/forbid|proibid|denylist|blocklist|protected_?paths|PROTECTED/i.test(read(s)));
  if (sem.length) assert.fail(`${sem.length} script(s) sem lista de caminhos proibidos — migrações, secrets e a própria CI ficam ao alcance do bot:\n    ${fmtList(sem)}`);
});

test('B10c circuit-breaker-presence: script autônomo precisa de modo dry-run', () => {
  const sem = pushers.filter((s) => !/dry[-_]?run/i.test(read(s)));
  if (sem.length) assert.fail(`${sem.length} script(s) sem modo dry-run — impossível ensaiar o ciclo sem escrever:\n    ${fmtList(sem)}`);
});
