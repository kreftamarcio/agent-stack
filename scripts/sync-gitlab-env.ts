import * as fs from 'fs';
import * as path from 'path';

interface GitLabVariable {
  key: string;
  value: string;
  variable_type: string;
  protected: boolean;
  masked: boolean;
  raw: boolean;
  environment_scope: string;
}

const GITLAB_API_URL = process.env.GITLAB_API_URL || 'https://gitlab.com/api/v4';
const GITLAB_TOKEN = process.env.GITLAB_PERSONAL_ACCESS_TOKEN;
const GITLAB_PROJECT_ID = process.env.GITLAB_PROJECT_ID || '86161811';

// GitLab masking regex: at least 8 chars, only [a-zA-Z0-9_+=/@:.-], single line
const MASKABLE_REGEX = /^[a-zA-Z0-9_+=/@:.-]{8,}$/;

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

    if (key) {
      result[key] = val;
    }
  }

  return result;
}

async function main() {
  console.log('====================================================');
  console.log('  Q1 AGENT STACK - GITLAB CI/CD ENV SYNCHRONIZER    ');
  console.log('====================================================');

  if (!GITLAB_TOKEN) {
    console.error('ERRO: GITLAB_PERSONAL_ACCESS_TOKEN não está definido no ambiente ou .env');
    process.exit(1);
  }

  const envPath = path.resolve(process.cwd(), '.env');
  const localEnv = parseEnvFile(envPath);
  const keys = Object.keys(localEnv);

  console.log(`[1/3] Lido .env local: ${keys.length} variáveis identificadas.`);
  console.log(`[2/3] Conectando a ${GITLAB_API_URL}/projects/${GITLAB_PROJECT_ID}...`);

  // 1. Fetch existing GitLab CI variables
  const getRes = await fetch(`${GITLAB_API_URL}/projects/${GITLAB_PROJECT_ID}/variables?per_page=100`, {
    headers: {
      'PRIVATE-TOKEN': GITLAB_TOKEN,
      'Accept': 'application/json'
    }
  });

  if (!getRes.ok) {
    const errText = await getRes.text();
    console.error(`Falha ao listar variáveis do GitLab (${getRes.status}):`, errText);
    process.exit(1);
  }

  const existingVars: GitLabVariable[] = await getRes.json();
  const existingMap = new Map<string, GitLabVariable>();
  for (const v of existingVars) {
    existingMap.set(v.key, v);
  }

  console.log(`Variáveis já existentes no GitLab: ${existingVars.length}`);

  // 2. Synchronize each variable
  let createdCount = 0;
  let updatedCount = 0;
  let errorCount = 0;

  for (const key of keys) {
    const value = localEnv[key];
    const canMask = MASKABLE_REGEX.test(value);

    const payload = {
      key,
      value,
      variable_type: 'env_var',
      protected: false,
      masked: canMask,
      raw: false,
      environment_scope: '*'
    };

    const exists = existingMap.has(key);

    try {
      if (exists) {
        // PUT update
        const putRes = await fetch(
          `${GITLAB_API_URL}/projects/${GITLAB_PROJECT_ID}/variables/${encodeURIComponent(key)}`,
          {
            method: 'PUT',
            headers: {
              'PRIVATE-TOKEN': GITLAB_TOKEN,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
          }
        );

        if (!putRes.ok) {
          // If masking failed, try without masking
          if (canMask) {
            payload.masked = false;
            const retryRes = await fetch(
              `${GITLAB_API_URL}/projects/${GITLAB_PROJECT_ID}/variables/${encodeURIComponent(key)}`,
              {
                method: 'PUT',
                headers: {
                  'PRIVATE-TOKEN': GITLAB_TOKEN,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
              }
            );
            if (retryRes.ok) {
              console.log(`  [UPDATE] ${key.padEnd(30)} -> OK (unmasked fallback)`);
              updatedCount++;
              continue;
            }
          }
          const err = await putRes.text();
          console.error(`  [FAIL UPDATE] ${key}: ${putRes.status} - ${err}`);
          errorCount++;
        } else {
          console.log(`  [UPDATE] ${key.padEnd(30)} -> OK (masked: ${canMask})`);
          updatedCount++;
        }
      } else {
        // POST create
        const postRes = await fetch(
          `${GITLAB_API_URL}/projects/${GITLAB_PROJECT_ID}/variables`,
          {
            method: 'POST',
            headers: {
              'PRIVATE-TOKEN': GITLAB_TOKEN,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
          }
        );

        if (!postRes.ok) {
          // If masking failed, try without masking
          if (canMask) {
            payload.masked = false;
            const retryRes = await fetch(
              `${GITLAB_API_URL}/projects/${GITLAB_PROJECT_ID}/variables`,
              {
                method: 'POST',
                headers: {
                  'PRIVATE-TOKEN': GITLAB_TOKEN,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
              }
            );
            if (retryRes.ok) {
              console.log(`  [CREATE] ${key.padEnd(30)} -> OK (unmasked fallback)`);
              createdCount++;
              continue;
            }
          }
          const err = await postRes.text();
          console.error(`  [FAIL CREATE] ${key}: ${postRes.status} - ${err}`);
          errorCount++;
        } else {
          console.log(`  [CREATE] ${key.padEnd(30)} -> OK (masked: ${canMask})`);
          createdCount++;
        }
      }
    } catch (err: any) {
      console.error(`  [EXCEPTION] ${key}: ${err.message}`);
      errorCount++;
    }
  }

  console.log('----------------------------------------------------');
  console.log(`[3/3] Sincronização concluída:`);
  console.log(`  - Criadas:   ${createdCount}`);
  console.log(`  - Atualizadas: ${updatedCount}`);
  console.log(`  - Falhas:    ${errorCount}`);
  console.log(`  - Total no GitLab: ${existingVars.length + createdCount}`);
  console.log('====================================================');
}

main().catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
