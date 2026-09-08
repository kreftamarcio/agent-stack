#!/usr/bin/env node
// Descoberta de SKILL.md públicos no GitHub Code Search, com particionamento por tamanho.
// A API devolve no máximo 1.000 itens por consulta; partições por `size:` cobrem além disso.
// Dedupe por SHA de blob: forks e cópias idênticas colapsam num único registro.
// Somente leitura. Respeita 30 buscas/min.
import fs from 'node:fs';

const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) { console.error('GITHUB_TOKEN ausente'); process.exit(3); }
const OUT = process.env.OUT ?? '/agent/workspace/skill-harvest/data';
fs.mkdirSync(OUT, { recursive: true });

const TERM = process.env.TERM_Q ?? 'allowed-tools';
// Partições de tamanho em bytes. Cobrem de arquivos mínimos a grandes.
const PARTS = (process.env.PARTS ?? '0..800,801..1500,1501..2500,2501..4000,4001..7000,7001..15000,>15000').split(',');
const PAGES = Number(process.env.PAGES ?? 2);       // páginas por partição (100 itens cada)
const SLEEP_MS = Number(process.env.SLEEP_MS ?? 2100); // 30 req/min => 1 a cada 2s

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(q, page) {
  const url = `https://api.github.com/search/code?q=${encodeURIComponent(q)}&per_page=100&page=${page}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'q1-skill-harvester/1.0 (research)',
    },
  });
  const rem = res.headers.get('x-ratelimit-remaining');
  if (res.status === 403 || res.status === 429) {
    const reset = Number(res.headers.get('x-ratelimit-reset') ?? 0) * 1000;
    const wait = Math.max(5000, reset - Date.now() + 1000);
    console.error(`  rate limit (${res.status}); aguardando ${Math.round(wait / 1000)}s`);
    await sleep(wait);
    return search(q, page);
  }
  if (!res.ok) { console.error(`  HTTP ${res.status} em "${q}" p${page}: ${(await res.text()).slice(0, 160)}`); return null; }
  return { ...(await res.json()), rem };
}

const bySha = new Map();   // sha do blob -> registro (dedupe de conteúdo idêntico)
const byRepo = new Map();  // repo -> nº de arquivos distintos
let brutos = 0, totalReportado = {};

for (const part of PARTS) {
  const q = `filename:SKILL.md ${TERM} size:${part}`;
  for (let page = 1; page <= PAGES; page++) {
    const r = await search(q, page);
    if (!r) break;
    if (page === 1) totalReportado[part] = r.total_count;
    const items = r.items ?? [];
    for (const it of items) {
      brutos++;
      const repo = it.repository?.full_name ?? it.repository ?? '?';
      if (!bySha.has(it.sha)) {
        bySha.set(it.sha, { sha: it.sha, path: it.path, repo, size_part: part, repos: [repo] });
        byRepo.set(repo, (byRepo.get(repo) ?? 0) + 1);
      } else {
        const rec = bySha.get(it.sha);
        if (!rec.repos.includes(repo)) rec.repos.push(repo);
      }
    }
    process.stderr.write(`  size:${part} p${page}: +${items.length} (total reportado ${r.total_count}, rate ${r.rem})\n`);
    if (items.length < 100) break;
    await sleep(SLEEP_MS);
  }
  await sleep(SLEEP_MS);
}

const registros = [...bySha.values()];
fs.writeFileSync(`${OUT}/discovered.jsonl`, registros.map((r) => JSON.stringify(r)).join('\n'));
const dupes = registros.filter((r) => r.repos.length > 1);

console.log(JSON.stringify({
  termo: TERM,
  particoes: PARTS.length,
  paginas_por_particao: PAGES,
  itens_brutos: brutos,
  blobs_distintos: registros.length,
  taxa_duplicacao: brutos ? +(1 - registros.length / brutos).toFixed(3) : 0,
  blobs_em_multiplos_repos: dupes.length,
  repos_distintos: byRepo.size,
  total_reportado_por_particao: totalReportado,
  arquivo: `${OUT}/discovered.jsonl`,
}, null, 2));
