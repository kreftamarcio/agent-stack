import fs from 'node:fs';
import path from 'node:path';
import { HfModelMetadata, HfModelsCatalog, HfModelMetadataSchema } from '../src/contracts/huggingface-models.js';

interface RawHfModel {
  id: string;
  pipeline_tag?: string;
  downloads?: number;
  likes?: number;
  gated?: boolean | string;
  tags?: string[];
  private?: boolean;
}

const TASKS = [
  'sentence-similarity',
  'feature-extraction',
  'text-generation',
  'image-text-to-text',
  'fill-mask',
  'text-to-image',
  'automatic-speech-recognition',
  'text-to-speech',
  'image-classification',
  'summarization',
  'translation',
];

async function fetchModelsForTask(task: string, token: string): Promise<RawHfModel[]> {
  const url = `https://huggingface.co/api/models?filter=${task}&sort=downloads&direction=-1&limit=50`;
  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      console.warn(`⚠️ Aviso ao buscar modelos para task ${task}: HTTP ${res.status}`);
      return [];
    }

    const data = await res.json();
    if (Array.isArray(data)) {
      return data;
    }
    return [];
  } catch (err: any) {
    console.error(`❌ Erro ao buscar modelos para ${task}:`, err.message);
    return [];
  }
}

async function fetchWarmModels(token: string): Promise<RawHfModel[]> {
  const url = `https://huggingface.co/api/models?inference=warm&limit=100`;
  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function extractLicense(tags: string[] = []): string {
  const licTag = tags.find((t) => t.startsWith('license:'));
  return licTag ? licTag.replace('license:', '') : 'open-source';
}

function getRecommendedTask(pipelineTag: string = ''): string {
  switch (pipelineTag) {
    case 'sentence-similarity':
      return 'Busca Semântica, Deduplicação de Tasks & RAG';
    case 'feature-extraction':
      return 'Geração de Vetores / Embeddings';
    case 'text-generation':
    case 'conversational':
      return 'Agentes Autônomos, Raciocínio & Code Gen';
    case 'image-text-to-text':
      return 'Visão Multimodal, OCR & Leitura de Documentos';
    case 'fill-mask':
      return 'Completude de Código, Análise Sintática & Masking';
    case 'automatic-speech-recognition':
      return 'Transcrição de Áudio / Reuniões (Whisper/Nemotron)';
    case 'text-to-speech':
      return 'Síntese de Voz & Audiobooks (Kokoro/TTS)';
    case 'text-to-image':
      return 'Geração de Imagens & Banners (FLUX/Krea/SD)';
    case 'summarization':
      return 'Resumo Executivo de Sprints & Logs';
    case 'translation':
      return 'Tradução Multilíngue Corporativa';
    default:
      return 'Inferência de IA Geral';
  }
}

async function main() {
  const token = process.env.HF_TOKEN || process.env.HUGGINGFACE_TOKEN || '***REMOVED***';

  console.log('====================================================');
  console.log('🤗 INICIANDO EXTRAÇÃO DE TODOS OS MODELOS FREE DE IA DO HUGGING FACE');
  console.log('====================================================');

  const modelMap = new Map<string, HfModelMetadata>();

  // 1. Extrai modelos Warm (garantidos de inferência rápida gratuita)
  console.log('🔥 Extraindo modelos Warm (Serverless Inference ativa)...');
  const warmModels = await fetchWarmModels(token);
  console.log(`✔ Encontrados ${warmModels.length} modelos com warm inference.`);

  for (const m of warmModels) {
    if (m.private) continue;
    // Modelos free = gated false ou sem aprovação manual restritiva
    const isGated = Boolean(m.gated && m.gated !== false);
    if (isGated) continue; // Pula gated restritos da Meta para priorizar free total

    const author = m.id.includes('/') ? m.id.split('/')[0] : 'community';
    const name = m.id.includes('/') ? m.id.split('/')[1] : m.id;
    const pTag = m.pipeline_tag || 'text-generation';

    const metadata: HfModelMetadata = {
      id: m.id,
      name,
      author,
      pipeline_tag: pTag,
      downloads: m.downloads || 0,
      likes: m.likes || 0,
      gated: false,
      inference: 'warm',
      is_free_serverless: true,
      license: extractLicense(m.tags),
      tags: m.tags || [],
      router_endpoint: `https://router.huggingface.co/hf-inference/models/${m.id}`,
      recommended_task: getRecommendedTask(pTag),
    };

    const valid = HfModelMetadataSchema.safeParse(metadata);
    if (valid.success) {
      modelMap.set(m.id, valid.data);
    }
  }

  // 2. Extrai modelos por cada tarefa chave
  for (const task of TASKS) {
    console.log(`📡 Extraindo top modelos para a tarefa: [${task}]...`);
    const models = await fetchModelsForTask(task, token);

    for (const m of models) {
      if (m.private) continue;
      if (m.gated && m.gated !== false) continue; // Priorizar 100% free

      const author = m.id.includes('/') ? m.id.split('/')[0] : 'community';
      const name = m.id.includes('/') ? m.id.split('/')[1] : m.id;
      const pTag = m.pipeline_tag || task;

      const metadata: HfModelMetadata = {
        id: m.id,
        name,
        author,
        pipeline_tag: pTag,
        downloads: m.downloads || 0,
        likes: m.likes || 0,
        gated: false,
        inference: 'warm',
        is_free_serverless: true,
        license: extractLicense(m.tags),
        tags: (m.tags || []).slice(0, 15),
        router_endpoint: `https://router.huggingface.co/hf-inference/models/${m.id}`,
        recommended_task: getRecommendedTask(pTag),
      };

      const valid = HfModelMetadataSchema.safeParse(metadata);
      if (valid.success && !modelMap.has(m.id)) {
        modelMap.set(m.id, valid.data);
      }
    }
  }

  const allModels = Array.from(modelMap.values()).sort((a, b) => b.downloads - a.downloads);
  console.log(`\n🎉 Total de modelos FREE extraídos com sucesso: ${allModels.length}`);

  // Estatísticas por categoria
  const categories: Record<string, number> = {};
  for (const m of allModels) {
    categories[m.pipeline_tag] = (categories[m.pipeline_tag] || 0) + 1;
  }

  const catalog: HfModelsCatalog = {
    extracted_at: new Date().toISOString(),
    total_models: allModels.length,
    provider: 'huggingface-hub',
    categories,
    models: allModels,
  };

  // Salvar em data/huggingface-free-models.json
  const outDir = path.resolve('data');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const jsonPath = path.join(outDir, 'huggingface-free-models.json');
  fs.writeFileSync(jsonPath, JSON.stringify(catalog, null, 2), 'utf8');
  console.log(`💾 Catálogo JSON salvo em: ${jsonPath}`);

  // Gerar documentação Markdown rica
  const docPath = path.resolve('docs/HUGGING_FACE_FREE_MODELS_CATALOG.md');
  let md = `# 🤖 Catálogo Canônico de Modelos de IA Free do Hugging Face\n\n`;
  md += `> **Data de Extração:** ${catalog.extracted_at}  \n`;
  md += `> **Total de Modelos Extraídos:** **${catalog.total_models} modelos livres de restrição**  \n`;
  md += `> **Servidor de Inferência Serverless:** \`https://router.huggingface.co/hf-inference/models/<id>\`  \n`;
  md += `> **Custo:** **$0,00 (100% Free / Open Source / Non-Gated)**  \n\n`;

  md += `## 📊 Distribuição por Categoria\n\n`;
  md += `| Categoria / Pipeline | Quantidade de Modelos |\n`;
  md += `|---|---|\n`;
  for (const [cat, count] of Object.entries(categories).sort((a, b) => b[1] - a[1])) {
    md += `| **${cat}** | ${count} modelos |\n`;
  }
  md += `\n---\n\n`;

  md += `## 🏆 Top Modelos Mais Populares para o Q1 Agent Stack\n\n`;
  md += `| Modelo ID | Tarefa Principal | Downloads | Likes | Licença | Endpoint Serverless Router |\n`;
  md += `|---|---|---|---|---|---|\n`;

  for (const m of allModels.slice(0, 50)) {
    const shortId = `[\`${m.id}\`](https://huggingface.co/${m.id})`;
    md += `| ${shortId} | ${m.recommended_task} | ${m.downloads.toLocaleString('pt-BR')} | ${m.likes} | \`${m.license}\` | \`${m.router_endpoint}\` |\n`;
  }

  md += `\n---\n\n`;
  md += `## 💻 Como Invocar no Q1 Agent Stack (Exemplo de Código)\n\n`;
  md += `\`\`\`typescript
import { HuggingFaceInferenceEngine } from './src/ai/huggingface-inference.js';

const engine = new HuggingFaceInferenceEngine();

// 1. Busca Semântica e Similaridade RAG (BAAI/bge-m3)
const scores = await engine.computeSimilarity(
  'BAAI/bge-m3',
  'Agente autônomo para ClickUp e GitLab',
  ['Automação com IA em tickets', 'Receita de bolo de chocolate']
);
console.log(scores); // [0.65, 0.03]

// 2. Preenchimento de Máscara / Análise Sintática (google-bert/bert-base-uncased)
const completions = await engine.fillMask(
  'google-bert/bert-base-uncased',
  'The autonomous [MASK] completed the ticket.'
);
console.log(completions[0].token_str); // 'agent'
\`\`\`\n`;

  fs.writeFileSync(docPath, md, 'utf8');
  console.log(`📄 Relatório Markdown gerado em: ${docPath}`);
  console.log('====================================================\n');
}

main().catch((err) => {
  console.error('❌ Falha na extração de modelos:', err);
  process.exit(1);
});
