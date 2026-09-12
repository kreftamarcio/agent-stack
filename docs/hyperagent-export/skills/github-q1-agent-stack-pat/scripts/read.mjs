#!/usr/bin/env node
// Leituras em sheenabrantleybfl8f-png/ski (alvo travado em lib.mjs).
//   node read.mjs tree [ref] [--paths]                 árvore recursiva (ref padrão = default_branch)
//   node read.mjs file <path> [ref] [--print | --out <arquivo-local>]
//   node read.mjs branches
//   node read.mjs commits [n] [ref]
//   node read.mjs info
import fs from 'node:fs';
import { api, paginate, repoInfo, REPO_PATH, out, die, parseArgs, encodePath } from './lib.mjs';

const [cmd, ...rest] = process.argv.slice(2);
const { flags, args } = parseArgs(rest, ['out']);

switch (cmd) {
  case 'info': {
    const info = await repoInfo();
    out({
      full_name: info.full_name,
      private: info.private,
      default_branch: info.default_branch,
      permissions: info.permissions ?? null,
      pushed_at: info.pushed_at,
      size_kb: info.size,
      open_issues: info.open_issues_count,
    });
    break;
  }

  case 'tree': {
    const info = await repoInfo();
    const ref = args[0] ?? info.default_branch;
    const { data } = await api('GET', `${REPO_PATH}/git/trees/${encodeURIComponent(ref)}?recursive=1`);
    if (data.truncated) {
      console.error('AVISO: árvore truncada pela API (limite de entradas). Contagens abaixo são PARCIAIS.');
    }
    const entries = data.tree.map((e) => ({ path: e.path, type: e.type, size: e.size ?? null, sha: e.sha }));
    if (flags.paths) {
      console.log(entries.map((e) => `${e.type}\t${e.path}`).join('\n'));
    } else {
      out({
        ref,
        sha: data.sha,
        truncated: Boolean(data.truncated),
        total: entries.length,
        blobs: entries.filter((e) => e.type === 'blob').length,
        trees: entries.filter((e) => e.type === 'tree').length,
        entries,
      });
    }
    break;
  }

  case 'file': {
    const [p, refArg] = args;
    if (!p) die('uso: file <path> [ref] [--print | --out <arquivo-local>]', 2);
    const info = await repoInfo();
    const ref = refArg ?? info.default_branch;
    const { data } = await api('GET', `${REPO_PATH}/contents/${encodePath(p)}?ref=${encodeURIComponent(ref)}`);
    if (Array.isArray(data)) {
      out({ path: p, ref, type: 'dir', entries: data.map((d) => ({ name: d.name, type: d.type, size: d.size, sha: d.sha })) });
      break;
    }
    if (data.encoding !== 'base64' || data.content == null) {
      die(
        `conteúdo não veio inline (size=${data.size}). Arquivos acima de 1 MB exigem a Blobs API — NÃO implementado nesta versão.`,
        1,
      );
    }
    const buf = Buffer.from(data.content, 'base64');
    if (flags.out) {
      fs.mkdirSync(require_dirname(flags.out), { recursive: true });
      fs.writeFileSync(flags.out, buf);
      out({ path: p, ref, sha: data.sha, size: data.size, gravado_em: flags.out, bytes_locais: buf.length, confere: buf.length === data.size });
    } else if (flags.print) {
      process.stdout.write(buf);
    } else {
      out({ path: p, ref, sha: data.sha, size: data.size, dica: 'use --print para exibir ou --out <arquivo> para salvar' });
    }
    break;
  }

  case 'branches': {
    const branches = await paginate(`${REPO_PATH}/branches`);
    out(branches.map((b) => ({ name: b.name, sha: b.commit.sha, protected: b.protected })));
    break;
  }

  case 'commits': {
    const n = Number(args[0] ?? 10);
    const info = await repoInfo();
    const ref = args[1] ?? info.default_branch;
    const { data } = await api('GET', `${REPO_PATH}/commits?per_page=${n}&sha=${encodeURIComponent(ref)}`);
    out(
      data.map((c) => ({
        sha: c.sha,
        date: c.commit.author?.date,
        author: c.commit.author?.name,
        message: (c.commit.message ?? '').split('\n')[0],
      })),
    );
    break;
  }

  default:
    die('comandos: info | tree [ref] [--paths] | file <path> [ref] [--print|--out <arquivo>] | branches | commits [n] [ref]', 2);
}

function require_dirname(p) {
  const i = p.lastIndexOf('/');
  return i > 0 ? p.slice(0, i) : '.';
}
