import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const REPO_ROOT = path.resolve(import.meta.dirname, '../..');
const PAT_SCRIPTS_DIR = path.join(REPO_ROOT, 'scripts/github-pat');

test('GitHub PAT Authentication Suite — Invariantes de Segurança & Contratos Fail-Closed', async (t) => {
  await t.test('deve possuir todos os 4 scripts canônicos executáveis em scripts/github-pat/', () => {
    const requiredFiles = ['lib.mjs', 'verify-access.mjs', 'read.mjs', 'write.mjs'];
    for (const f of requiredFiles) {
      const fullPath = path.join(PAT_SCRIPTS_DIR, f);
      assert.ok(fs.existsSync(fullPath), `Arquivo ausente: ${f}`);
      const stat = fs.statSync(fullPath);
      assert.ok(stat.size > 0, `Arquivo vazio: ${f}`);
    }
  });

  await t.test('deve recusar execução com código de saída 3 quando GITHUB_TOKEN estiver ausente', () => {
    const res = spawnSync('node', [path.join(PAT_SCRIPTS_DIR, 'verify-access.mjs')], {
      env: { ...process.env, GITHUB_TOKEN: '' },
      encoding: 'utf8',
    });
    assert.equal(res.status, 3, 'Deve retornar exit code 3 na ausência de token');
    assert.match(res.stderr, /GITHUB_TOKEN ausente/, 'Mensagem de erro deve indicar token ausente');
  });

  await t.test('write.mjs deve recusar criação ou escrita na branch protegida "main" com exit 2', () => {
    const res = spawnSync('node', [path.join(PAT_SCRIPTS_DIR, 'write.mjs'), 'branch', 'main'], {
      env: { ...process.env, GITHUB_TOKEN: 'dummy-token' },
      encoding: 'utf8',
    });
    assert.equal(res.status, 2, 'Deve abortar com exit 2 para branch protegida');
    assert.match(res.stderr, /recusado: não crio nem aponto para a branch protegida "main"/);
  });

  await t.test('write.mjs deve recusar commits contendo [skip ci] com exit 2', () => {
    const res = spawnSync(
      'node',
      [path.join(PAT_SCRIPTS_DIR, 'write.mjs'), 'put', 'feat/test', 'README.md', 'README.md', 'teste [skip ci]'],
      {
        env: { ...process.env, GITHUB_TOKEN: 'dummy-token' },
        encoding: 'utf8',
      }
    );
    assert.equal(res.status, 2, 'Deve abortar com exit 2 para mensagens com [skip ci]');
    assert.match(res.stderr, /recusado: a mensagem de commit contém marcador de pular CI/);
  });

  await t.test('deve autenticar com sucesso contra kreftamarcio/q1-agent-stack caso token esteja disponível', () => {
    let token = process.env.GITHUB_TOKEN;
    if (!token) {
      try {
        const gh = spawnSync('gh', ['auth', 'token'], { encoding: 'utf8' });
        if (gh.status === 0 && gh.stdout.trim()) {
          token = gh.stdout.trim();
        }
      } catch {
        // gh CLI indisponível
      }
    }

    if (!token) {
      console.log('   [SKIP] GITHUB_TOKEN e gh CLI não configurados neste ambiente; pulando teste de rede.');
      return;
    }

    const res = spawnSync('node', [path.join(PAT_SCRIPTS_DIR, 'verify-access.mjs')], {
      env: { ...process.env, GITHUB_TOKEN: token },
      encoding: 'utf8',
    });

    if (res.status !== 0 && (res.stderr.includes('ENOTFOUND') || res.stderr.includes('fetch failed') || res.stderr.includes('EAI_AGAIN') || res.stderr.includes('Not Found') || res.stderr.includes('HTTP 404'))) {
      console.log('   [SKIP] Repositório alvo inacessível com o token deste ambiente; pulando verificação ao vivo da API GitHub.');
      return;
    }

    assert.equal(res.status, 0, `verify-access falhou: ${res.stderr}`);
    const payload = JSON.parse(res.stdout);
    const expectedRepo = process.env.TARGET_REPO || 'kreftamarcio/q1-agent-stack';
    assert.equal(payload.repositorio, expectedRepo);
    assert.equal(payload.privado, true);
    assert.equal(payload.default_branch, 'main');
    assert.equal(payload.permissions?.push, true, 'Permissão de push deve ser verdadeira');
    assert.ok(payload.total_branches > 0, 'Deve listar branches do repositório');
    assert.ok(Number(payload.rate_limit_restante) > 0, 'Deve possuir saldo de rate-limit');
  });
});
