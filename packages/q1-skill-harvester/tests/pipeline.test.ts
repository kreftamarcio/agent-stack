import { describe, expect, it } from 'vitest';
import { parseSkillMarkdown } from '../src/pipeline.js';

describe('Skill Markdown Parsing & Brain Invariants', () => {
  const sampleSkillMd = `---
name: sample-agent-skill
description: Uma skill de exemplo para teste de parser e verificação de frontmatter.
---

# Sample Agent Skill

## Quando usar (Triggers)
Ative esta skill quando precisar testar pipelines de CI/CD.

## Definição de Pronto (DoD)
- Código compilado
- Testes 100% passando

## Contrato
\`\`\`ts
interface SampleContract {
  id: string;
}
\`\`\`

Esta skill não depende de shell nem de binários locais.
`;

  it('extrai metadados do frontmatter e calcula tamanho corretamente', () => {
    const parsed = parseSkillMarkdown(sampleSkillMd, 'fallback-name');

    expect(parsed.name).toBe('sample-agent-skill');
    expect(parsed.description).toBe('Uma skill de exemplo para teste de parser e verificação de frontmatter.');
    expect(parsed.hasFrontmatter).toBe(true);
    expect(parsed.hasTriggers).toBe(true);
    expect(parsed.hasDoD).toBe(true);
    expect(parsed.hasContractSchema).toBe(true);
    expect(parsed.brainBlockers.length).toBe(0);
    expect(parsed.linesCount).toBeGreaterThan(10);
  });

  it('detecta blockers de compatibilidade Brain quando há menção a MCP externo ou CLI', () => {
    const skillWithBlockers = `---
name: external-tool-skill
description: Skill que precisa de MCP externo e CLI local.
---
Esta skill precisa de um mcp server customizado rodando em localhost:8080.
Execute: npm run start
`;

    const parsed = parseSkillMarkdown(skillWithBlockers, 'tool');
    expect(parsed.brainBlockers.length).toBeGreaterThanOrEqual(2);
    expect(parsed.brainBlockers).toContain('Dependência de MCP externo');
    expect(parsed.brainBlockers).toContain('Dependência de CLI local');
  });

  it('trunca descrições maiores que 1024 caracteres para respeitar o teto do Brain', () => {
    const hugeDesc = 'X'.repeat(1200);
    const textWithHugeDesc = `---\nname: huge-desc\ndescription: ${hugeDesc}\n---\n# Huge`;
    const parsed = parseSkillMarkdown(textWithHugeDesc, 'huge');

    expect(parsed.description.length).toBeLessThanOrEqual(1024);
    expect(parsed.description.endsWith('...')).toBe(true);
  });
});
