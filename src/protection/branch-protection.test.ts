import { describe, it } from 'node:test';
import assert from 'node:assert';
import { execSync } from 'node:child_process';
import {
  RulesetPayloadSchema,
  ClassicBranchProtectionSchema,
  generateCanonicalRuleset,
  generateCanonicalClassicProtection,
} from './branch-protection.js';

describe('🛡️ Branch Protection Suite — Contratos e Validações Zod', () => {
  it('deve gerar payload de Ruleset válido de acordo com o contrato estrito', () => {
    const ruleset = generateCanonicalRuleset('main');
    assert.strictEqual(ruleset.name.includes('Protect main branch'), true);
    assert.strictEqual(ruleset.target, 'branch');
    assert.strictEqual(ruleset.enforcement, 'active');
    assert.deepStrictEqual(ruleset.conditions.ref_name.include, ['refs/heads/main']);
    
    // Validar se contém as regras de deleção e non_fast_forward
    const types = ruleset.rules.map(r => r.type);
    assert.strictEqual(types.includes('deletion'), true);
    assert.strictEqual(types.includes('non_fast_forward'), true);
    assert.strictEqual(types.includes('required_status_checks'), true);
  });

  it('deve rejeitar regras de Ruleset com campos desconhecidos ou inválidos', () => {
    assert.throws(() => {
      RulesetPayloadSchema.parse({
        name: 'Invalid',
        rules: [{ type: 'unknown_rule_type' }],
      });
    });
  });

  it('deve gerar Classic Branch Protection válida', () => {
    const classic = generateCanonicalClassicProtection();
    assert.strictEqual(classic.allow_force_pushes, false);
    assert.strictEqual(classic.allow_deletions, false);
    assert.strictEqual(classic.required_status_checks.strict, true);
  });
});

describe('🛡️ Git Pre-Push Hook — Verificação de Invariantes', () => {
  const hookPath = '.githooks/pre-push';

  it('deve bloquear tentativa de deleção da branch main (zero sha)', () => {
    const zeroSha = '0000000000000000000000000000000000000000';
    const input = `(delete) ${zeroSha} refs/heads/main 1111111111111111111111111111111111111111\n`;

    let failed = false;
    try {
      execSync(`bash ${hookPath} origin git@github.com:test/repo.git`, {
        input,
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (err: any) {
      failed = true;
      assert.strictEqual(err.status, 1);
      assert.match(err.stderr.toString(), /Tentativa de DELEÇÃO da branch protegida 'main'/);
    }
    assert.strictEqual(failed, true, 'O hook deveria ter abortado a deleção com exit code 1');
  });

  it('deve permitir push sem bloqueio para branches que não são main (ex: feat/test)', () => {
    const someSha = '1234567890123456789012345678901234567890';
    const input = `refs/heads/feat/test ${someSha} refs/heads/feat/test ${someSha}\n`;

    const output = execSync(`bash ${hookPath} origin git@github.com:test/repo.git`, {
      input,
      stdio: ['pipe', 'pipe', 'pipe'],
      encoding: 'utf-8',
    });
    // Não deve disparar verificação de status checks da main
    assert.strictEqual(output.includes('Validando status checks obrigatórios antes do push para \'main\''), false);
  });
});
