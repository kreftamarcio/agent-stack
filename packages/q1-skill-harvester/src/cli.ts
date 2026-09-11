#!/usr/bin/env node
import path from 'node:path';
import { validateEnv } from './env.js';
import { SkillHarvesterPipeline } from './pipeline.js';

async function main() {
  console.log('🚀 Iniciando Q1 Skill Harvester (Hard Mode — Multi-API, SQLite WAL, Content-Addressed)...');

  const env = validateEnv(process.env);
  const args = process.argv.slice(2);

  let budget = 100;
  let outDir: string | undefined;
  let reparse = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--budget' && args[i + 1]) {
      budget = parseInt(args[++i], 10);
    } else if (args[i] === '--outDir' && args[i + 1]) {
      outDir = path.resolve(args[++i]);
    } else if (args[i] === '--reparse') {
      reparse = true;
    }
  }

  const pipeline = new SkillHarvesterPipeline({
    githubToken: env.GITHUB_TOKEN,
    serperApiKey: env.SERPER_API_KEY,
    serperApiKey2: env.SERPER_API_KEY_2,
    tavilyApiKey: env.TAVILY_API_KEY,
    crawlforgeApiKey: env.CRAWLFORGE_API_KEY,
    firecrawlApiKey: env.FIRECRAWL_API_KEY,
    budget,
    outDir,
    reparse,
  });

  const result = await pipeline.run();

  console.log(`\n✅ Execução Hard Mode concluída com sucesso!`);
  console.log(`- Diretório de saída: ${result.outDir}`);
  console.log(`- Skills homologadas (Zod strict): ${result.skills.length}`);
  console.log(`- Skills rejeitadas: ${result.rejected.length}`);
  console.log(`- Deadletters: ${result.deadletters.length}`);
  console.log(`- Hosts em compliance: ${result.compliance.length}`);
}

main().catch((err) => {
  console.error('❌ Erro fatal na execução do pipeline:', err);
  process.exit(1);
});
