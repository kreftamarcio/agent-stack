import fs from 'fs';

const token = process.env.GITHUB_TOKEN || (() => {
  if (fs.existsSync('.env')) {
    const env = fs.readFileSync('.env', 'utf8');
    const match = env.match(/GITHUB_TOKEN=([^\r\n]+)/);
    if (match) return match[1].trim();
  }
  return null;
})();

if (!token) {
  console.error("ERRO: GITHUB_TOKEN não configurado.");
  process.exit(1);
}

const classificationPath = 'reports/github_audit_classification.json';
if (!fs.existsSync(classificationPath)) {
  console.error("ERRO: Execute o inventário primeiro.");
  process.exit(1);
}

const repos = JSON.parse(fs.readFileSync(classificationPath, 'utf8'));
const microScaffolds = repos.filter(r => r.tier === 'MICRO_SCAFFOLD');

console.log(`[DRY-RUN] Total de micro-scaffolds candidatos à exclusão: ${microScaffolds.length}`);
console.log("Amostra dos primeiros 20:");
console.table(microScaffolds.slice(0, 20).map(r => ({
  name: r.name,
  size_kb: r.size_kb,
  created: r.created,
  pushed: r.pushed
})));

const isExecute = process.argv.includes('--execute');

if (!isExecute) {
  console.log("\n[INFO] Modo SIMULAÇÃO (--dry-run). Nenhum repositório foi excluído.");
  console.log("Para executar a exclusão após autorização explícita do usuário, use: node scripts/github-cleanup-batch.mjs --execute");
  process.exit(0);
}

const PROTECTED_WHITELIST = new Set([
  'q1-agent-stack', 'q1-whatsapp-os', 'multi-agent-orchestrator', 'prompt-forge',
  'rag-engine', 'eval-harness', 'felabration', 'tacoclip', 'q1-digital', 'q1b2b',
  'clickup', 'test', 'vercel-hobby-pipeline', 'davidmoveis', 'ferreiradesentupidora',
  'sitealessandro', 'bruxo-da-luz-', 'floripaprime', 'reservas', 'radio',
  'vagas-radar', 'jornada-interior', 'instaantigravity', 'botz', 'q1ads',
  'sheenabrantleybfl8f-png.github.io', 'Projeto'
]);

async function deleteRepo(name) {
  if (PROTECTED_WHITELIST.has(name)) {
    console.warn(`[BLOQUEADO] ${name} está na WHITELIST DE PROTEÇÃO. Exclusão abortada.`);
    return false;
  }

  console.log(`[DELETE] Excluindo repositório: sheenabrantleybfl8f-png/${name}...`);
  const res = await fetch(`https://api.github.com/repos/sheenabrantleybfl8f-png/${name}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'User-Agent': 'Antigravity-Cleanup',
      'Accept': 'application/vnd.github.v3+json'
    }
  });

  if (res.status === 204) {
    console.log(`[SUCESSO] ${name} excluído.`);
    return true;
  } else {
    const txt = await res.text();
    console.error(`[FALHA] Não foi possível excluir ${name}: HTTP ${res.status}`, txt);
    return false;
  }
}

async function runCleanup() {
  console.log(`[EXECUÇÃO INICIADA] Excluindo ${microScaffolds.length} repositórios...`);
  let deleted = 0;
  let failed = 0;

  for (const r of microScaffolds) {
    const ok = await deleteRepo(r.name);
    if (ok) deleted++;
    else failed++;
    // Intervalo de segurança para não tomar rate limit da API do GitHub
    await new Promise(res => setTimeout(res, 800));
  }

  console.log(`\n[FINALIZADO] ${deleted} excluídos com sucesso. ${failed} falhas.`);
}

runCleanup().catch(console.error);
