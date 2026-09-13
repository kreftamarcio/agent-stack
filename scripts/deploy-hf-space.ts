import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

async function main() {
  const token = process.env.HF_TOKEN || process.env.HUGGINGFACE_TOKEN;
  const username = process.env.HUGGINGFACE_USERNAME || 'mkfdev12';
  const spaceName = process.env.HUGGINGFACE_SPACE_NAME || 'q1-agent-stack';

  if (!token) {
    throw new Error('HF_TOKEN ou HUGGINGFACE_TOKEN não encontrado no ambiente');
  }

  console.log('====================================================');
  console.log(`🚀 Sincronizando Q1 Agent Stack com Hugging Face Space: ${username}/${spaceName}`);
  console.log('====================================================');

  const tmpDir = path.resolve('.cache/hf-space-sync');
  if (fs.existsSync(tmpDir)) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  fs.mkdirSync(tmpDir, { recursive: true });

  const remoteUrl = `https://${username}:${token}@huggingface.co/spaces/${username}/${spaceName}`;

  console.log('📥 Clonando repositório do Space...');
  execSync(`git clone ${remoteUrl} ${tmpDir}`, { stdio: 'pipe' });

  console.log('📋 Copiando arquivos do Q1 Agent Stack para o Space...');
  // 1. README.md com frontmatter do Space
  const readmeContent = `---
title: Q1 Agent Stack — Production Dashboard
emoji: ⚡
colorFrom: indigo
colorTo: purple
sdk: static
pinned: false
---

# ⚡ Q1 Agent Stack — Production Edge & Storage

Dashboard Corporativo de Agentes Autônomos, MCP Servers e Invariantes Zod.

- **Espaço:** [mkfdev12/q1-agent-stack](https://huggingface.co/spaces/mkfdev12/q1-agent-stack)
- **Live URL:** [https://mkfdev12-q1-agent-stack.static.hf.space](https://mkfdev12-q1-agent-stack.static.hf.space)
- **Object Storage:** Hugging Face S3 Bucket (\`https://s3.hf.co/mkfdev12/q1-storage\`)
- **Edge Gateway:** Cloudflare Worker (\`q1-gitlab-clickup-bridge\`)
`;
  fs.writeFileSync(path.join(tmpDir, 'README.md'), readmeContent, 'utf8');

  // 2. index.html (do portal Q1)
  const sourceIndex = path.resolve('public/index.html');
  if (fs.existsSync(sourceIndex)) {
    fs.copyFileSync(sourceIndex, path.join(tmpDir, 'index.html'));
  } else {
    fs.copyFileSync(path.resolve('index.html'), path.join(tmpDir, 'index.html'));
  }

  // 3. nexor.html
  const sourceNexor = path.resolve('public/nexor.html');
  if (fs.existsSync(sourceNexor)) {
    fs.copyFileSync(sourceNexor, path.join(tmpDir, 'nexor.html'));
  }

  // 4. PACKAGES_MANIFEST.md
  const sourceManifest = path.resolve('PACKAGES_MANIFEST.md');
  if (fs.existsSync(sourceManifest)) {
    fs.copyFileSync(sourceManifest, path.join(tmpDir, 'PACKAGES_MANIFEST.md'));
  }

  // 5. huggingface-free-models.json
  const sourceModels = path.resolve('data/huggingface-free-models.json');
  if (fs.existsSync(sourceModels)) {
    fs.copyFileSync(sourceModels, path.join(tmpDir, 'huggingface-free-models.json'));
    const tmpDataDir = path.join(tmpDir, 'data');
    if (!fs.existsSync(tmpDataDir)) fs.mkdirSync(tmpDataDir, { recursive: true });
    fs.copyFileSync(sourceModels, path.join(tmpDataDir, 'huggingface-free-models.json'));
  }

  console.log('📤 Realizando commit e push para o Space...');
  execSync('git config user.name "Marcio Dev Teste"', { cwd: tmpDir });
  execSync('git config user.email "dev@q1stack.com"', { cwd: tmpDir });
  execSync('git add .', { cwd: tmpDir });

  try {
    const status = execSync('git status --porcelain', { cwd: tmpDir }).toString();
    if (status.trim()) {
      execSync('git commit -m "deploy: update Q1 Agent Stack portal, catalog and metadata"', { cwd: tmpDir });
      execSync('git push origin main', { cwd: tmpDir });
      console.log('✅ Push efetuado com sucesso!');
    } else {
      console.log('ℹ️ Space já está atualizado com os arquivos mais recentes.');
    }
  } catch (err: any) {
    console.error('⚠️ Erro no commit/push:', err.message);
    throw err;
  } finally {
    // Limpeza
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log('====================================================');
  console.log(`🌐 Live URL: https://${username}-${spaceName}.static.hf.space`);
  console.log(`🔗 Hugging Face Space: https://huggingface.co/spaces/${username}/${spaceName}`);
  console.log('====================================================');
}

main().catch((err) => {
  console.error('❌ Falha na sincronização do Space:', err);
  process.exit(1);
});
