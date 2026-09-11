import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  SerperJobHunterClient,
  renderJobsMarkdownTable,
  SerperJobQuery
} from '../src/integrations/serper-job-hunter.js';

async function main() {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) {
    console.error('❌ ERRO: SERPER_API_KEY não definida nas variáveis de ambiente (.env)');
    process.exit(1);
  }

  const queries: SerperJobQuery[] = [
    {
      gl: 'br',
      hl: 'pt-br',
      tbs: 'qdr:d',
      page: 1,
      num: 10,
      q: 'site:linkedin.com/jobs ("pcd" OR "afirmativa") ("desenvolvedor" OR "software" OR "ti")'
    },
    {
      gl: 'br',
      hl: 'pt-br',
      tbs: 'qdr:d',
      page: 1,
      num: 10,
      q: 'site:linkedin.com/jobs ("typescript" OR "react" OR "node.js" OR "full stack") ("remoto" OR "brasil")'
    },
    {
      gl: 'br',
      hl: 'pt-br',
      tbs: 'qdr:d',
      page: 1,
      num: 10,
      q: '(site:gupy.io OR site:job-boards.greenhouse.io) ("typescript" OR "react" OR "node") ("remoto")'
    }
  ];

  console.log('🚀 Iniciando pipeline Serper Job Hunter via Grafo de Automação...');
  const client = new SerperJobHunterClient({ apiKey });

  const state = await client.executePipeline(queries);

  const markdownDigest = renderJobsMarkdownTable(state);
  console.log('\n' + markdownDigest + '\n');

  // Persistência em disco com estado auditável
  const reportsDir = resolve(process.cwd(), 'reports');
  mkdirSync(reportsDir, { recursive: true });

  const mdPath = resolve(reportsDir, 'job-digest-latest.md');
  const jsonPath = resolve(reportsDir, 'job-digest-latest.json');

  writeFileSync(mdPath, markdownDigest, 'utf-8');
  writeFileSync(jsonPath, JSON.stringify(state, null, 2), 'utf-8');

  console.log(`✅ Relatórios persistidos com sucesso:`);
  console.log(`   - Markdown: ${mdPath}`);
  console.log(`   - JSON: ${jsonPath}`);
}

main().catch((err) => {
  console.error('❌ Erro na execução do pipeline:', err);
  process.exit(1);
});
