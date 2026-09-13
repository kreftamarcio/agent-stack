import { execSync } from 'child_process';

interface GitLabProject {
  id: number;
  name: string;
  path_with_namespace: string;
  marked_for_deletion_at?: string | null;
}

// 🛡️ REPOSITÓRIOS PROTEGIDOS (NUNCA EXCLUIR)
const PROTECTED_PROJECT_IDS = new Set<number>([
  86161811, // Q1digital/q1-agent-stack (CANÔNICO MONOREPO PRE-SEED)
  86137601  // q1570030/q1-whatsapp-os (WHATSAPP OS)
]);

async function main() {
  console.log('================================================================');
  console.log('🔥 Q1 AGENT STACK — PURGA DEFINITIVA E IMEDIATA NO GITLAB');
  console.log('================================================================\n');

  console.log('[1/3] Consultando projetos na conta GitLab...');
  const rawProjects = execSync("glab api '/projects?membership=true&per_page=100'", {
    encoding: 'utf-8'
  });

  const projects: GitLabProject[] = JSON.parse(rawProjects);
  console.log(`  -> Encontrados ${projects.length} projetos na conta.\n`);

  // Identifica projetos que estão em exclusão pendente
  const scheduledForDeletion = projects.filter(p => {
    if (PROTECTED_PROJECT_IDS.has(p.id)) return false;
    return (
      Boolean(p.marked_for_deletion_at) ||
      p.path_with_namespace.includes('deletion_scheduled')
    );
  });

  console.log(`[2/3] Identificados ${scheduledForDeletion.length} projetos em 'exclusão pendente' para eliminação na raiz:`);
  for (const p of scheduledForDeletion) {
    console.log(`  - ID: ${p.id} | ${p.path_with_namespace}`);
  }
  console.log('');

  let purgedCount = 0;
  let failCount = 0;

  for (const [idx, p] of scheduledForDeletion.entries()) {
    if (PROTECTED_PROJECT_IDS.has(p.id)) {
      console.error(`🚨 ALERTA: ID ${p.id} é protegido! Abortando purga.`);
      process.exit(1);
    }

    const counter = `[${idx + 1}/${scheduledForDeletion.length}]`;
    const encodedPath = encodeURIComponent(p.path_with_namespace);
    const endpoint = `/projects/${p.id}?permanently_remove=true&full_path=${encodedPath}`;

    try {
      console.log(`${counter} Purgando definitivamente ID ${p.id} (${p.path_with_namespace})...`);
      const res = execSync(`glab api -X DELETE '${endpoint}'`, {
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe']
      });
      console.log(`    🔥 Eliminado de vez na raiz: ${res.trim() || 'OK'}`);
      purgedCount++;
    } catch (err: any) {
      if (err.message && err.message.includes('404')) {
        console.log(`    ℹ️ ID ${p.id} já não existe mais (404 Purged).`);
        purgedCount++;
      } else {
        console.error(`    ❌ Falha ao purgar ID ${p.id}:`, err.message || err);
        failCount++;
      }
    }
  }

  console.log('\n================================================================');
  console.log(`🎉 PURGA CONCLUÍDA: ${purgedCount} eliminados na raiz, ${failCount} falhas.`);
  console.log('================================================================\n');

  console.log('[3/3] Verificando lista final de repositórios ativos no GitLab:');
  const finalRaw = execSync("glab api '/projects?membership=true&per_page=100'", {
    encoding: 'utf-8'
  });
  const finalProjects: GitLabProject[] = JSON.parse(finalRaw);

  console.log('\n📦 REPOSITÓRIOS REMANESCENTES NO SEU GITLAB:');
  for (const p of finalProjects) {
    const isProtected = PROTECTED_PROJECT_IDS.has(p.id) ? '🛡️ [PROTEGIDO/ATIVO]' : '⚠️ [OUTRO]';
    console.log(`  ${isProtected} ID: ${p.id} | ${p.path_with_namespace}`);
  }
}

main().catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
