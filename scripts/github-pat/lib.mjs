// Biblioteca comum da skill github-q1-agent-stack-pat.
// TRAVA DE ALVO: esta skill opera em kreftamarcio/q1-agent-stack (ou TARGET_REPO).
// Zero dependências (Node >= 20, fetch nativo). Nunca imprime o token nem headers de requisição.
const [targetOwner, targetRepo] = (process.env.TARGET_REPO || 'kreftamarcio/q1-agent-stack').split('/');
export const OWNER = targetOwner;
export const REPO = targetRepo;
export const FULL = `${OWNER}/${REPO}`;
export const API = 'https://api.github.com';
export const REPO_PATH = `/repos/${OWNER}/${REPO}`;
export const PROTECTED = new Set(['main', 'master']);

export function die(msg, code = 1) {
  console.error(msg);
  process.exit(code);
}

export function out(obj) {
  console.log(JSON.stringify(obj, null, 2));
}

function token() {
  const t = process.env.GITHUB_TOKEN;
  if (!t || !t.trim()) {
    die('GITHUB_TOKEN ausente. Execute via RunWithCredentials da skill github-q1-agent-stack-pat.', 3);
  }
  return t.trim();
}

/**
 * Chamada REST autenticada.
 * - Em erro HTTP fora de `allow`: imprime método, caminho, status e corpo (nunca headers) e encerra com código 1.
 * - Em status listado em `allow`: devolve { status, data } para o chamador decidir.
 */
export async function api(method, path, body, { accept, allow = [] } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: {
      Authorization: `Bearer ${token()}`,
      Accept: accept ?? 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'q1-agent-stack-pat-skill/1.0',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  const rate = {
    remaining: res.headers.get('x-ratelimit-remaining'),
    reset: res.headers.get('x-ratelimit-reset'),
  };
  if (!res.ok && !allow.includes(res.status)) {
    const corpo = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    die(`${method} ${path} → HTTP ${res.status}\n${corpo}\nrate-limit restante: ${rate.remaining}`, 1);
  }
  return { status: res.status, data, link: res.headers.get('link'), rate };
}

/** Paginação via header Link (per_page=100). */
export async function paginate(path) {
  const items = [];
  let url = path.includes('?') ? `${path}&per_page=100` : `${path}?per_page=100`;
  while (url) {
    const { data, link } = await api('GET', url);
    if (Array.isArray(data)) items.push(...data);
    const next = link && link.split(',').find((p) => p.includes('rel="next"'));
    url = next ? next.match(/<([^>]+)>/)[1].replace(API, '') : null;
  }
  return items;
}

/** Confere que a resposta do repositório é o alvo travado; qualquer outro → abort. */
export function assertRepo(repoData) {
  if ((repoData?.full_name ?? '').toLowerCase() !== FULL.toLowerCase()) {
    die(`alvo inesperado: a API devolveu "${repoData?.full_name}" em vez de ${FULL}. Abortando.`, 2);
  }
}

export async function repoInfo() {
  const { data } = await api('GET', REPO_PATH);
  assertRepo(data);
  return data;
}

export function refuseDefaultBranch(branch, defaultBranch) {
  if (PROTECTED.has(branch) || branch === defaultBranch) {
    die(`recusado: escrita direta na branch protegida "${branch}". Use branch nova + Pull Request.`, 2);
  }
}

export function refuseSkipCi(message) {
  if (/\[(skip ci|ci skip|no ci|skip actions|actions skip)\]/i.test(message)) {
    die('recusado: a mensagem de commit contém marcador de pular CI. Toda escrita passa pelo pipeline.', 2);
  }
}

/** Parser mínimo: flags com valor (--out X, --expect-sha X) e booleanas (--paths, --print, --draft). */
export function parseArgs(rest, valued = []) {
  const flags = {};
  const args = [];
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a.startsWith('--')) {
      const name = a.slice(2);
      if (valued.includes(name)) flags[name] = rest[++i];
      else flags[name] = true;
    } else {
      args.push(a);
    }
  }
  return { flags, args };
}

export function encodePath(p) {
  return p.split('/').map(encodeURIComponent).join('/');
}
