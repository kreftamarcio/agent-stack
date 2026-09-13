import { execSync } from 'node:child_process';

async function main() {
  console.log('====================================================');
  console.log('🚀 SUÍTE UNIFICADA DE AUTENTICAÇÃO HUGGING FACE (STORAGE + IAS)');
  console.log('====================================================\n');

  console.log('--- ETAPA 1: Autenticação Hugging Face S3 (Object Storage) ---');
  execSync('node --env-file=.env node_modules/.bin/tsx scripts/verify-hf-s3.ts', { stdio: 'inherit' });

  console.log('\n--- ETAPA 2: Autenticação das IAs do Hugging Face (Inference Engine) ---');
  execSync('node --env-file=.env node_modules/.bin/tsx scripts/verify-hf-ai.ts', { stdio: 'inherit' });

  console.log('\n====================================================');
  console.log('✅ HUGGING FACE 100% AUTENTICADO EM STORAGE E MODELOS DE IA!');
  console.log('====================================================\n');
}

main().catch((err) => {
  console.error('❌ Falha na suíte unificada de autenticação HF:', err);
  process.exit(1);
});
