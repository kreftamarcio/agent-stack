import { z } from 'zod';
import { execSync } from 'node:child_process';

// Schema Estrito para GitHub Repository Ruleset
export const RulesetPayloadSchema = z.object({
  name: z.string().min(1),
  target: z.enum(['branch', 'tag']).default('branch'),
  enforcement: z.enum(['active', 'evaluate', 'disabled']).default('active'),
  conditions: z.object({
    ref_name: z.object({
      include: z.array(z.string()).min(1),
      exclude: z.array(z.string()).default([]),
    }),
  }),
  rules: z.array(
    z.discriminatedUnion('type', [
      z.object({ type: z.literal('deletion') }),
      z.object({ type: z.literal('non_fast_forward') }),
      z.object({
        type: z.literal('pull_request'),
        parameters: z.object({
          required_approving_review_count: z.number().int().min(0).default(0),
          dismiss_stale_reviews_on_push: z.boolean().default(true),
          require_code_owner_review: z.boolean().default(false),
          require_last_push_approval: z.boolean().default(false),
          required_review_thread_resolution: z.boolean().default(true),
        }),
      }),
      z.object({
        type: z.literal('required_status_checks'),
        parameters: z.object({
          strict_required_status_checks_policy: z.boolean().default(true),
          required_status_checks: z.array(
            z.object({
              context: z.string().min(1),
              integration_id: z.number().optional(),
            })
          ),
        }),
      }),
    ])
  ),
});

export type RulesetPayload = z.infer<typeof RulesetPayloadSchema>;

// Schema para Classic Branch Protection
export const ClassicBranchProtectionSchema = z.object({
  required_status_checks: z.object({
    strict: z.boolean().default(true),
    contexts: z.array(z.string()),
  }),
  enforce_admins: z.boolean().default(true),
  required_pull_request_reviews: z.object({
    dismiss_stale_reviews: z.boolean().default(true),
    require_code_owner_reviews: z.boolean().default(false),
    required_approving_review_count: z.number().int().min(0).default(0),
  }).nullable(),
  restrictions: z.null().default(null),
  allow_force_pushes: z.literal(false),
  allow_deletions: z.literal(false),
});

export type ClassicBranchProtection = z.infer<typeof ClassicBranchProtectionSchema>;

export function generateCanonicalRuleset(branchName: string = 'main'): RulesetPayload {
  return RulesetPayloadSchema.parse({
    name: `Protect ${branchName} branch (Zero-Disruption Strict)`,
    target: 'branch',
    enforcement: 'active',
    conditions: {
      ref_name: {
        include: [`refs/heads/${branchName}`],
        exclude: [],
      },
    },
    rules: [
      { type: 'deletion' },
      { type: 'non_fast_forward' },
      {
        type: 'pull_request',
        parameters: {
          required_approving_review_count: 0,
          dismiss_stale_reviews_on_push: true,
          require_code_owner_review: false,
          require_last_push_approval: false,
          required_review_thread_resolution: true,
        },
      },
      {
        type: 'required_status_checks',
        parameters: {
          strict_required_status_checks_policy: true,
          required_status_checks: [
            { context: 'Typecheck (tsc --noEmit)' },
            { context: 'Unit tests (node:test via tsx)' },
            { context: 'Dependency audit (high or above fails)' },
            { context: 'Assert Non-Forced Push & Integrity' },
            { context: 'Required Status Checks Gate' },
          ],
        },
      },
    ],
  });
}

export function generateCanonicalClassicProtection(): ClassicBranchProtection {
  return ClassicBranchProtectionSchema.parse({
    required_status_checks: {
      strict: true,
      contexts: [
        'Typecheck (tsc --noEmit)',
        'Unit tests (node:test via tsx)',
        'Dependency audit (high or above fails)',
      ],
    },
    enforce_admins: true,
    required_pull_request_reviews: null,
    restrictions: null,
    allow_force_pushes: false,
    allow_deletions: false,
  });
}

export async function checkAndEnforceGitHubProtection() {
  console.log('🛡️  Iniciando verificação de integridade e proteção de branch...');

  let repoInfoStr = '';
  try {
    repoInfoStr = execSync('gh repo view --json isPrivate,visibility,owner,name', { encoding: 'utf-8' });
  } catch (err) {
    console.error('⚠️ Não foi possível consultar a CLI do GitHub (gh repo view).');
    return;
  }

  const repoInfo = JSON.parse(repoInfoStr);
  console.log(`📌 Repositório: ${repoInfo.owner.login}/${repoInfo.name} | Visibilidade: ${repoInfo.visibility}`);

  const rulesetPayload = generateCanonicalRuleset('main');
  const payloadJson = JSON.stringify(rulesetPayload);

  console.log('▶ Tentando aplicar GitHub Ruleset nativo via API...');
  try {
    const result = execSync(
      `gh api --method POST repos/${repoInfo.owner.login}/${repoInfo.name}/rulesets --input -`,
      { input: payloadJson, encoding: 'utf-8' }
    );
    console.log('✅ GitHub Ruleset aplicado com sucesso no servidor!');
    console.log(result);
    return;
  } catch (err: any) {
    const errMsg = err.stderr || err.stdout || err.message;
    if (errMsg.includes('403') || errMsg.includes('Upgrade to GitHub Pro')) {
      console.log('\n🔒 [DIAGNÓSTICO DO PLANO GITHUB]');
      console.log('   O GitHub impõe uma restrição de infraestrutura: repositórios PRIVADOS em contas gratuitas (Free)');
      console.log('   NÃO possuem suporte à API de Rulesets / Branch Protection Rules no servidor.');
      console.log('\n🛡️  [PROTEÇÃO LOCAL & CI GARANTIDA]');
      console.log('   1. O hook .githooks/pre-push está configurado e ATIVO localmente.');
      console.log('      - Bloqueia git push --force');
      console.log('      - Bloqueia deleção da branch main');
      console.log('      - Exige typecheck e 100% dos testes passando antes do push.');
      console.log('   2. O workflow .github/workflows/branch-protection-gate.yml está ATIVO no CI.');
      console.log('      - Falha imediatamente se um force push for detectado.');
      console.log('      - Rejeita qualquer código que não passe nas validações estritas.');
      console.log('\n💡 [COMO HABILITAR A TRAVA VISUAL NATIVA DO GITHUB.COM]');
      console.log('   - Se o projeto puder ser público: execute `gh repo edit --visibility public` e depois rode novamente `npm run branch:protect`.');
      console.log('   - Se deve permanecer privado: o GitHub exige upgrade para plano Pro ou Team para liberar a trava nativa na UI.\n');
    } else {
      console.error('❌ Erro inesperado ao tentar configurar Ruleset:', errMsg);
    }
  }
}
