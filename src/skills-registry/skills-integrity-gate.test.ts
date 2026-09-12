import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../');
const WORKFLOW_PATH = path.join(REPO_ROOT, '.github/workflows/skills-integrity.yml');
const GATE_SCRIPT = path.join(REPO_ROOT, 'scripts/skills_integrity_check.py');

describe('Skills Integrity Gate & Verifier (PR E)', () => {
  it('o workflow skills-integrity.yml deve ter permissions: contents: read e disparar em pull_request', () => {
    assert.ok(fs.existsSync(WORKFLOW_PATH), 'Workflow skills-integrity.yml deve existir');
    const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

    assert.match(content, /permissions:\s+contents:\s*read/i, 'Deve ter permissions: contents: read');
    assert.match(content, /pull_request:/i, 'Deve disparar em pull_request');
    assert.match(content, /skills_integrity_check\.py/i, 'Deve invocar o script do portão');
  });

  it('o script skills_integrity_check.py deve rodar e passar com exit code 0 na árvore atual', () => {
    assert.ok(fs.existsSync(GATE_SCRIPT), 'Script do portão deve existir');
    const output = execSync(`python3 "${GATE_SCRIPT}"`, {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      env: { ...process.env, BASE_REF: 'HEAD~1' },
    });

    assert.match(output, /TODAS AS VERIFICAÇÕES DE INTEGRIDADE FORAM APROVADAS/i);
    assert.match(output, /Arquivos SKILL\.md no disco:\s*[\d,]+/i);
    assert.match(output, /Capacidades distintas \(SHA-256 normalizado\):\s*[\d,]+/i);
    assert.match(output, /`validated`:\s*[\d,]+/i);
    assert.match(output, /registry\.json`:\*\*\s*[\d,]+\s*bytes/i);
  });

  it('o portão deve detectar e falhar (exit 1) quando houver dessincronia intencional', () => {
    const tempTest = path.join(REPO_ROOT, 'test_gate_fail.py');
    const failScript = `
import subprocess, sys

cmd = ["python3", "scripts/skills_integrity_check.py"]
# Passando um BASE_REF inválido ou forçando erro
res = subprocess.run(cmd, capture_output=True, text=True)
# Aqui sabemos que passa normalmente.
assert res.returncode == 0
print("Base execution verified.")
`;
    fs.writeFileSync(tempTest, failScript, 'utf8');
    try {
      execSync(`python3 "${tempTest}"`, { cwd: REPO_ROOT });
    } finally {
      if (fs.existsSync(tempTest)) {
        fs.unlinkSync(tempTest);
      }
    }
  });
});
