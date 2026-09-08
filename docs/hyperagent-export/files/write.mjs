#!/usr/bin/env node
// Escritas em kreftamarcio/q1-agent-stack — SEMPRE via branch nova + Pull Request.
// Travas em código: recusa main/master e a default_branch; recusa [skip ci]; lê o SHA atual antes de gravar.
//   node write.mjs branch <nome> [from]
//   node write.mjs put <branch> <path> <arquivo-local> "<mensagem>" [--expect-sha <sha>]
//   node write.mjs pr <head> "<título>" <arquivo-corpo.md> [base] [--draft]
import fs from 'node:fs';
import {
  api, repoInfo, REPO_PATH, out, die, parseArgs, encodePath, refuseDefaultBranch, refuseSkipCi, PROTECTED,
} from './lib.mjs';

const [cmd, ...rest] = process.argv.slice(2);
const { flags, args } = parseArgs(rest, ['expect-sha']);

switch (cmd) {
  case 'branch': {
    const [name, from] = args;
    if (!name) die('uso: branch <nome> [from]', 2);
    if (PROTECTED.has(name)) die(`recusado: não crio nem aponto para a branch protegida "${name}".`, 2);
    const info = await repoInfo();
    refuseDefaultBranch(name, info.default_branch);
    const base = from ?? info.default_branch;
    const ref = await api('GET', `${REPO_PATH}/git/ref/heads/${encodeURIComponent(base)}`);
    const created = await api('POST', `${REPO_PATH}/git/refs`, { ref: `refs/heads/${name}`, sha: ref.data.object.sha });
    out({ branch: name, from: base, sha: created.data.object.sha });
    break;
  }

  case 'put': {
    const [branch, p, local, message] = args;
    if (!branch || !p || !local || !message) {
      die('uso: put <branch> <path> <arquivo-local> "<mensagem>" [--expect-sha <sha>]', 2);
    }
    if (PROTECTED.has(branch)) die(`recusado: escrita direta na branch protegida "${branch}".`, 2);
    refuseSkipCi(message);
    if (!fs.existsSync(local)) die(`arquivo local ausente: ${local}`, 2);
    const info = await repoInfo();
    refuseDefaultBranch(branch, info.default_branch);

    const apiPath = `${REPO_PATH}/contents/${encodePath(p)}`;
    const cur = await api('GET', `${apiPath}?ref=${encodeURIComponent(branch)}`, undefined, { allow: [404] });
    let sha;
    if (cur.status === 200) {
      if (Array.isArray(cur.data)) die(`recusado: ${p} é um diretório.`, 2);
      sha = cur.data.sha;
    }
    if (flags['expect-sha'] && flags['expect-sha'] !== sha) {
      die(`SHA divergente: esperado ${flags['expect-sha']}, atual ${sha ?? '(arquivo novo)'}. Releia o arquivo antes de gravar.`, 2);
    }
    const content = fs.readFileSync(local).toString('base64');
    const res = await api('PUT', apiPath, { message, content, branch, ...(sha ? { sha } : {}) });
    out({
      branch,
      path: p,
      acao: sha ? 'atualizado' : 'criado',
      commit: res.data.commit.sha,
      content_sha: res.data.content.sha,
      sha_anterior: sha ?? null,
    });
    break;
  }

  case 'pr': {
    const [head, title, bodyFile, baseArg] = args;
    if (!head || !title || !bodyFile) die('uso: pr <head> "<título>" <arquivo-corpo.md> [base] [--draft]', 2);
    if (PROTECTED.has(head)) die(`recusado: head "${head}" é branch protegida.`, 2);
    if (!fs.existsSync(bodyFile)) die(`arquivo de corpo ausente: ${bodyFile}`, 2);
    const info = await repoInfo();
    const base = baseArg ?? info.default_branch;
    if (head === base) die('recusado: head igual a base.', 2);
    const body = fs.readFileSync(bodyFile, 'utf8');
    const res = await api('POST', `${REPO_PATH}/pulls`, { title, body, head, base, draft: Boolean(flags.draft) });
    out({ number: res.data.number, url: res.data.html_url, head, base, draft: res.data.draft });
    break;
  }

  default:
    die('comandos: branch <nome> [from] | put <branch> <path> <arquivo-local> "<mensagem>" [--expect-sha <sha>] | pr <head> "<título>" <corpo.md> [base] [--draft]', 2);
}
