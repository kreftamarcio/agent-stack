import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { abs, exists, treePaths, symlinks, relativeLinks, fmtList } from '../lib/util.mjs';

function mdFilesUnder(relDir) {
  const out = [];
  if (!fs.existsSync(abs(relDir))) return out;
  for (const e of fs.readdirSync(abs(relDir), { withFileTypes: true })) {
    const rel = path.posix.join(relDir, e.name);
    if (e.isDirectory()) out.push(...mdFilesUnder(rel));
    else if (e.name.endsWith('.md')) out.push(rel);
  }
  return out;
}

test('B6 internal-link-integrity: todo link relativo em README.md e docs/**/*.md deve apontar para um caminho existente na árvore (symlinks resolvidos)', () => {
  const tree = treePaths();
  const links = symlinks();
  const resolve = (p) => {
    for (const [k, v] of Object.entries(links)) if (p === k || p.startsWith(k + '/')) return path.posix.normalize(v + p.slice(k.length));
    return p;
  };
  const existsInTree = (p) => tree.has(p) || [...tree].some((t) => t.startsWith(p.replace(/\/$/, '') + '/')) || Object.keys(links).includes(p);
  const files = ['README.md', ...mdFilesUnder('docs')].filter(exists);
  const quebrados = [];
  let total = 0;
  for (const f of files) {
    for (const l of relativeLinks(f)) {
      total++;
      const r = resolve(l.resolved);
      if (!existsInTree(r)) quebrados.push(`${l.from} → ${l.raw} (resolvido: ${r})`);
    }
  }
  console.log(`# arquivos=${files.length} links relativos=${total} quebrados=${quebrados.length} symlinks=${JSON.stringify(links)}`);
  if (quebrados.length) assert.fail(`${quebrados.length}/${total} links relativos apontam para caminhos inexistentes:\n    ${fmtList(quebrados, 10)}`);
});
