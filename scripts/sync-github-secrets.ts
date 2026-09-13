import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

function parseEnvFile(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Arquivo ${filePath} não encontrado.`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const result: Record<string, string> = {};

  for (const rawLine of content.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;

    const key = line.substring(0, eqIdx).trim();
    let val = line.substring(eqIdx + 1).trim();

    // Strip surrounding quotes
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.substring(1, val.length - 1);
    }

    if (key && val) {
      result[key] = val;
    }
  }

  return result;
}

async function main() {
  console.log('====================================================');
  console.log('  Q1 AGENT STACK — GITHUB ACTIONS SECRETS SYNC     ');
  console.log('====================================================');

  const repo = 'kreftamarcio/q1-agent-stack';
  const envPath = path.resolve(process.cwd(), '.env');
  const localEnv = parseEnvFile(envPath);
  const keys = Object.keys(localEnv);

  console.log(`[1/2] Lido .env local: ${keys.length} variáveis identificadas.`);
  console.log(`[2/2] Sincronizando com GitHub Actions Secrets (${repo})...\n`);

  let successCount = 0;
  let skippedCount = 0;

  for (const key of keys) {
    const value = localEnv[key];
    if (!value || value === '""' || value === "''") {
      skippedCount++;
      continue;
    }

    try {
      // Use gh secret set with stdin to avoid leaking in process list
      execSync(`gh secret set ${key} --repo ${repo}`, {
        input: value,
        stdio: ['pipe', 'pipe', 'pipe'],
        encoding: 'utf-8'
      });
      console.log(`  ✅ [GITHUB SECRET] ${key.padEnd(35)} -> Sincronizado com sucesso`);
      successCount++;
    } catch (err: any) {
      console.error(`  ❌ [FALHA] ${key}:`, err.message || err);
    }
  }

  console.log('\n====================================================');
  console.log(`🎉 Sincronização concluída: ${successCount} secrets sincronizados, ${skippedCount} vazios.`);
  console.log('====================================================');
}

main().catch((err) => {
  console.error('Erro fatal ao sincronizar segredos:', err);
  process.exit(1);
});
