import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SerperSkillQuerySchema,
  SerperOrganicItemSchema,
  SerperBatchResponseSchema,
  TechAreaCategoryEnum,
  AuthenticatedSkillSchema,
  CircuitBreaker,
  parseYamlFrontmatter,
  classifySkillDomain,
  classifyTechCategory,
  auditSkillStructural8Signals,
  convertGitHubUrlToRaw,
  SerperSkillScraper
} from './serper-skill-scraper.js';

test('Serper Skill Scraper — Contratos Estritos Zod', async (t) => {
  await t.test('deve validar query válida com defaults aplicados', () => {
    const parsed = SerperSkillQuerySchema.safeParse({
      q: 'site:github.com "SKILL.md" agent'
    });
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.tbs, 'qdr:d');
      assert.equal(parsed.data.page, 1);
      assert.equal(parsed.data.num, 10);
      assert.equal(parsed.data.gl, 'us');
      assert.equal(parsed.data.hl, 'en');
    }
  });

  await t.test('deve rejeitar query vazia (fail-closed)', () => {
    const parsed = SerperSkillQuerySchema.safeParse({ q: '' });
    assert.equal(parsed.success, false);
  });

  await t.test('deve validar e higienizar item orgânico', () => {
    const parsed = SerperOrganicItemSchema.safeParse({
      title: 'Awesome Agent Skill',
      link: 'https://github.com/test/repo/blob/main/skills/agent/SKILL.md',
      snippet: 'An advanced autonomous agent skill'
    });
    assert.equal(parsed.success, true);
  });

  await t.test('deve rejeitar link inválido em item orgânico', () => {
    const parsed = SerperOrganicItemSchema.safeParse({
      title: 'Skill',
      link: 'not-a-valid-url'
    });
    assert.equal(parsed.success, false);
  });

  await t.test('deve validar resposta batch do Serper em array e em objeto único', () => {
    const single = {
      searchParameters: { q: 'test' },
      organic: [
        {
          title: 'Skill 1',
          link: 'https://github.com/test/skill1'
        }
      ]
    };
    assert.equal(SerperBatchResponseSchema.safeParse(single).success, true);
    assert.equal(SerperBatchResponseSchema.safeParse([single]).success, true);
  });
});

test('Serper Skill Scraper — Circuit Breaker & Resiliência', async (t) => {
  await t.test('deve iniciar fechado e transitar para aberto após 3 falhas', () => {
    const cb = new CircuitBreaker(3, 1000);
    assert.equal(cb.getState(), 'CLOSED');
    assert.equal(cb.canExecute(), true);

    cb.recordFailure();
    cb.recordFailure();
    assert.equal(cb.getState(), 'CLOSED');

    cb.recordFailure();
    assert.equal(cb.getState(), 'OPEN');
    assert.equal(cb.canExecute(), false);
  });

  await t.test('deve resetar o circuito após sucesso', () => {
    const cb = new CircuitBreaker(3, 1000);
    cb.recordFailure();
    cb.recordFailure();
    cb.recordSuccess();
    assert.equal(cb.getState(), 'CLOSED');
    assert.equal(cb.canExecute(), true);
  });
});

test('Serper Skill Scraper — Parsing Frontmatter & Classificação', async (t) => {
  await t.test('deve extrair campos de frontmatter YAML corretamente', () => {
    const raw = `---
name: Cloudflare Worker Skill
description: Manage edge deployments with Cloudflare Workers.
domain: engineering
category: CLOUD_DEVOPS_INFRA
---
# Instructions
Step 1: deploy`;

    const { hasFrontmatter, fields, body } = parseYamlFrontmatter(raw);
    assert.equal(hasFrontmatter, true);
    assert.equal(fields.name, 'Cloudflare Worker Skill');
    assert.equal(fields.description, 'Manage edge deployments with Cloudflare Workers.');
    assert.match(body, /# Instructions/);
  });

  await t.test('deve classificar domínios e categorias técnicas', () => {
    const categoryAgent = classifyTechCategory('agent-orchestrator', 'Autonomous Swarm multi-agent');
    assert.equal(categoryAgent, 'AI_AGENTS_ORCHESTRATION');

    const categorySec = classifyTechCategory('security-scanner', 'vulnerability audit CVE guardrails');
    assert.equal(categorySec, 'SECURITY_DEVSECOPS');

    const domainSec = classifySkillDomain('security-scanner', 'vulnerability CVE');
    assert.equal(domainSec, 'security');
  });

  await t.test('deve converter URL de GitHub para raw.githubusercontent.com', () => {
    const ghUrl = 'https://github.com/user/repo/blob/main/skills/test/SKILL.md';
    const rawUrl = convertGitHubUrlToRaw(ghUrl);
    assert.equal(rawUrl, 'https://raw.githubusercontent.com/user/repo/main/skills/test/SKILL.md');
  });
});

test('Serper Skill Scraper — Auditoria Estrutural de 8 Sinais', async (t) => {
  await t.test('deve aprovar skill completa com todos os sinais estruturais', () => {
    const validMarkdown = `---
name: autonomous-agent-director
description: Complete autonomous orchestration director for complex workflows.
---

# Autonomous Agent Director

## 1. Gatilhos de Ativação
Disparado quando o usuário solicita coordenação autônoma.

## 2. Parâmetros de Entrada
- Task: string obrigatória.

## 3. Procedimento Operacional
1. Analisar objetivo
2. Mapear dependências
3. Executar pipeline:
\`\`\`bash
npm run execute-task
\`\`\`

## 4. Validação & Critérios de Sucesso
- Execução com zero erros de contrato.

## 5. Contratos Zod
\`\`\`typescript
export const InputSchema = z.object({ task: z.string() });
\`\`\`

## 6. Circuit Breaker & Resiliência
- Teto de retentativas: 3 tentativas com backoff.
- Fail-closed com interrupção graciosa.

## 7. Limitações & Tradeoffs
- When not to use: não use em pipelines puramente síncronos de baixa latência.

## 8. Verifiable References & Standard
- Referência: https://q1.digital/contracts.ts
- Licença: MIT Canonical Standard
`;

    const audit = auditSkillStructural8Signals(
      'autonomous-agent-director',
      'autonomous-agent-director',
      'Complete autonomous orchestration director for complex workflows.',
      validMarkdown
    );

    assert.equal(audit.passedAudit, true);
    assert.ok(audit.score >= 6);
  });
});

test('Serper Skill Scraper — Matriz de 15 Queries & Repositórios de Elite', async (t) => {
  await t.test('deve gerar matriz com exatamente 15 queries especializadas para 48h', () => {
    const scraper = new SerperSkillScraper({
      apiKey: 'test-api-key',
      timeframe: 'qdr:d2',
    });

    const queries = scraper.generateExtremeTechQueries();
    assert.equal(queries.length, 15);
    for (const q of queries) {
      assert.equal(q.tbs, 'qdr:d2');
      assert.ok(q.q.includes('site:github.com "SKILL.md"'));
    }
  });

  await t.test('deve conter repositórios de elite globais indexados', () => {
    const repos = Object.keys(SerperSkillScraper.ELITE_REPO_SKILLS);
    assert.ok(repos.includes('anthropics/skills'));
    assert.ok(repos.includes('addyosmani/agent-skills'));
    assert.ok(repos.includes('garrytan/gstack'));
    assert.ok(repos.includes('modelcontextprotocol/servers'));
    assert.ok(repos.includes('figma/mcp-server-guide'));
    assert.ok(repos.includes('nousresearch/hermes-agent'));
    assert.ok(repos.includes('mvanhorn/last30days-skill'));
    assert.ok(repos.includes('wpultimatesecurity/WordPress-Security-Skills'));
    assert.ok(repos.includes('microsoft/azure-skills'));
    assert.ok(repos.includes('trailofbits/skills'));
    assert.ok(repos.includes('vercel-labs/agent-skills'));
    assert.ok(repos.includes('nvidia/skills'));
    assert.ok(repos.includes('tech-leads-club/agent-skills'));
  });
});

