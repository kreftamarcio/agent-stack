import { execSync } from 'child_process';

interface TargetProject {
  id: number;
  path: string;
}

// 🛡️ CIRCUIT BREAKER: NUNCA EXCLUIR ESTES REPOSITÓRIOS
const PROTECTED_PROJECT_IDS = new Set<number>([
  86161811, // Q1digital/q1-agent-stack (CANÔNICO MONOREPO STARTUP PRE-SEED)
  86137601  // q1570030/q1-whatsapp-os (WHATSAPP OS)
]);

// 🎯 REPOSITÓRIOS APROVADOS PARA EXCLUSÃO CIRÚRGICA
const TARGET_PROJECTS: TargetProject[] = [
  // 1. Duplicatas do q1-agent-stack
  { id: 86237630, path: 'q1570030/q1-agent-stack' },
  { id: 86162301, path: 'dev6385437/q1-agent-stack' },

  // 2. Os 23 microrrepositórios já consolidados no monorepo e no GitHub
  { id: 86137736, path: 'Q1digital/experiment-tracker' },
  { id: 86137735, path: 'Q1digital/write-ahead-log' },
  { id: 86137734, path: 'Q1digital/rlhf-pipeline' },
  { id: 86137733, path: 'Q1digital/bulkhead-pattern' },
  { id: 86137732, path: 'Q1digital/prompt-forge' },
  { id: 86137731, path: 'Q1digital/service-mesh-lite' },
  { id: 86137713, path: 'Q1digital/rag-engine' },
  { id: 86137712, path: 'Q1digital/context-window-optimizer' },
  { id: 86137711, path: 'Q1digital/agent-marketplace' },
  { id: 86137710, path: 'Q1digital/threat-modeler' },
  { id: 86137709, path: 'Q1digital/data-generator' },
  { id: 86137708, path: 'Q1digital/source-freshness-tracker' },
  { id: 86137603, path: 'Q1digital/hallucination-detector' },
  { id: 86137602, path: 'Q1digital/multimodal-router' },
  { id: 86137600, path: 'Q1digital/sharding-proxy' },
  { id: 86137599, path: 'Q1digital/vector-db-bench' },
  { id: 86137598, path: 'Q1digital/oauth-server' },
  { id: 86137478, path: 'Q1digital/job-scheduler' },
  { id: 86137477, path: 'Q1digital/change-data-capture' },
  { id: 86137476, path: 'Q1digital/captaleads' },
  { id: 86137475, path: 'Q1digital/agent-handoff' },
  { id: 86137474, path: 'Q1digital/conversational-retrieval' },
  { id: 86137473, path: 'Q1digital/data-contracts' }
];

async function main() {
  console.log('================================================================');
  console.log('🛡️  Q1 AGENT STACK — EXCLUSÃO CIRÚRGICA DE REPOSITÓRIOS GITLAB');
  console.log('================================================================\n');

  console.log('🔒 REPOSITÓRIOS PROTEGIDOS (IMUTÁVEIS):');
  for (const id of PROTECTED_PROJECT_IDS) {
    console.log(`  🛡️  ID ${id} — PROTEGIDO`);
  }
  console.log(`\n📋 TOTAL DE ALVOS IDENTIFICADOS PARA EXCLUSÃO: ${TARGET_PROJECTS.length}\n`);

  let deletedCount = 0;
  let failedCount = 0;

  for (const [idx, target] of TARGET_PROJECTS.entries()) {
    // Verificação estrita de segurança
    if (PROTECTED_PROJECT_IDS.has(target.id)) {
      console.error(`🚨 ALERTA CRÍTICO: Tentativa de excluir repositório protegido ID ${target.id}! Abortando.`);
      process.exit(1);
    }

    const counter = `[${idx + 1}/${TARGET_PROJECTS.length}]`;
    try {
      console.log(`${counter} Excluindo ID ${target.id} (${target.path})...`);
      const output = execSync(`glab api -X DELETE /projects/${target.id}`, {
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe']
      });
      console.log(`    ✅ Sucesso: ${output.trim() || 'Excluído com sucesso'}`);
      deletedCount++;
    } catch (err: any) {
      // Se já retornou 404, significa que já foi excluído
      if (err.message && err.message.includes('404')) {
        console.log(`    ℹ️ Repositório ID ${target.id} já não existia (404).`);
        deletedCount++;
      } else {
        console.error(`    ❌ Falha ao excluir ID ${target.id}:`, err.message || err);
        failedCount++;
      }
    }
  }

  console.log('\n================================================================');
  console.log(`🎉 RESULTADO: ${deletedCount} excluídos, ${failedCount} falhas.`);
  console.log('================================================================\n');

  console.log('🔍 VERIFICANDO ESTADO FINAL DA CONTA GITLAB...');
  try {
    const remaining = execSync("glab api '/projects?membership=true&per_page=100' | jq -r '.[] | \"\\(.id)\\t\\(.path_with_namespace)\"'", {
      encoding: 'utf-8'
    });
    console.log('\n📦 REPOSITÓRIOS REMANESCENTES NO GITLAB:');
    console.log(remaining.trim());
  } catch (e: any) {
    console.error('Falha ao listar remanescentes:', e.message);
  }
}

main().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
