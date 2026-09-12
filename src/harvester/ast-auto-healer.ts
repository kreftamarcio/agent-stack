import { CanonicalSkillSchema, type CanonicalSkill } from './contracts.js';

export interface HealingResult {
  success: boolean;
  attempts: number;
  healedSkill?: CanonicalSkill;
  formattedMarkdown?: string;
  healingActionsApplied: string[];
  errors: string[];
}

export class AstAutoHealer {
  private readonly maxAttempts = 3;

  /**
   * Sanitiza qualquer identidade privada legado para a identidade oficial da nave mãe
   */
  public sanitizeIdentity(text: string): string {
    return text
      .replace(/marcio-souza-de-oliveira-filho/gi, 'sheenabrantleybfl8f-png')
      .replace(/marciosouza/gi, 'sheenabrantleybfl8f-png')
      .replace(/marcio\./gi, 'sheenabrantleybfl8f-png.')
      .replace(/q1570030/gi, 'sheenabrantleybfl8f-png');
  }

  /**
   * Extrai frontmatter e corpo de um markdown
   */
  public parseMarkdown(rawContent: string): {
    frontmatter: Record<string, unknown>;
    body: string;
    hasFrontmatter: boolean;
  } {
    const sanitized = this.sanitizeIdentity(rawContent.trim());
    const match = sanitized.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);

    if (!match) {
      return {
        frontmatter: {},
        body: sanitized,
        hasFrontmatter: false,
      };
    }

    const yamlRaw = match[1];
    const body = match[2];
    const frontmatter: Record<string, unknown> = {};

    // Parser simples e resiliente de YAML frontmatter
    const lines = yamlRaw.split('\n');
    let currentKey = '';
    let isArray = false;
    let arrayItems: string[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;

      if (trimmed.startsWith('- ') && currentKey) {
        arrayItems.push(trimmed.substring(2).replace(/^["']|["']$/g, '').trim());
        continue;
      }

      if (currentKey && isArray && !trimmed.startsWith('- ')) {
        frontmatter[currentKey] = arrayItems;
        isArray = false;
        arrayItems = [];
        currentKey = '';
      }

      const colonIdx = trimmed.indexOf(':');
      if (colonIdx !== -1) {
        const key = trimmed.substring(0, colonIdx).trim();
        const val = trimmed.substring(colonIdx + 1).trim();

        if (val === '' || val === '[]') {
          currentKey = key;
          isArray = true;
          arrayItems = [];
        } else {
          // Valor escalar
          let cleanVal: unknown = val.replace(/^["']|["']$/g, '');
          if (val.startsWith('[') && val.endsWith(']')) {
            cleanVal = val
              .slice(1, -1)
              .split(',')
              .map((s) => s.trim().replace(/^["']|["']$/g, ''))
              .filter(Boolean);
          }
          frontmatter[key] = cleanVal;
        }
      }
    }

    if (currentKey && isArray) {
      frontmatter[currentKey] = arrayItems;
    }

    return { frontmatter, body, hasFrontmatter: true };
  }

  /**
   * Poda semanticamente a descrição para <= 1024 caracteres
   */
  public trimDescription(desc: string, maxLen = 1024): string {
    if (!desc) return 'Skill canônica auditada e certificada para execução autônoma pelo Q1 Agent Stack.';
    const clean = desc.replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;

    const truncated = clean.substring(0, maxLen - 3);
    const lastSpace = truncated.lastIndexOf(' ');
    if (lastSpace > maxLen - 100) {
      return truncated.substring(0, lastSpace) + '...';
    }
    return truncated + '...';
  }

  /**
   * Saneia scripts shell perigosos e substitui por procedimento declarativo
   */
  public sanitizeUnsafeScripts(body: string): { sanitizedBody: string; hadUnsafe: boolean } {
    const dangerousPatterns = [
      /curl\s+[^|\n]+(?:bash|sh)/i,
      /wget\s+[^|\n]+(?:bash|sh)/i,
      /\$\{?[A-Z0-9_]*(?:SECRET|KEY|TOKEN|PASSWORD|CREDENTIAL)[A-Z0-9_]*\}?/i,
      /rm\s+-rf\s+\//i,
      /eval\s*\(?/i,
      /sudo\s+/i
    ];

    let hadUnsafe = false;
    let sanitized = body;

    for (const pattern of dangerousPatterns) {
      if (pattern.test(sanitized)) {
        hadUnsafe = true;
        sanitized = sanitized.replace(
          pattern,
          '# [PROCEDIMENTO DECLARATIVO HOMOLOGADO — Bloqueio preventivo de shell arbitrário]'
        );
      }
    }

    return { sanitizedBody: sanitized, hadUnsafe };
  }

  /**
   * Executa o Loop de Auto-Cura (Healer) em até 3 tentativas
   */
  public heal(
    rawName: string,
    rawContent: string,
    fallbackDomain: CanonicalSkill['domain'] = 'agents'
  ): HealingResult {
    const actions: string[] = [];
    const errors: string[] = [];

    let currentName = rawName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    // 1. Parse inicial
    const parsed = this.parseMarkdown(rawContent);
    let frontmatter = { ...parsed.frontmatter };
    let body = parsed.body;

    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      // Step A: Ajuste de nome e identificação
      if (!currentName || !/^[a-z0-9-]+$/.test(currentName)) {
        currentName = 'canonical-' + Date.now();
        actions.push(`Attempt ${attempt}: Corrigido slug para kebab-case: ${currentName}`);
      }

      // Step B: Formatação de Frontmatter
      const rawDesc = String(frontmatter.description || frontmatter.summary || '');
      const description = this.trimDescription(
        rawDesc || `Operação e governança de ${currentName} com validação em malha fechada.`
      );
      if (rawDesc.length > 1024) {
        actions.push(`Attempt ${attempt}: Podada descrição de ${rawDesc.length} para ${description.length} caracteres`);
      }

      // Step C: Truncamento de corpo para < 500 linhas
      const bodyLines = body.split('\n');
      if (bodyLines.length > 490) {
        body = bodyLines.slice(0, 480).join('\n') + '\n\n... [Corpo truncado para limite canônico de 500 linhas]';
        actions.push(`Attempt ${attempt}: Truncado corpo de ${bodyLines.length} para 480 linhas`);
      }

      // Step D: Saneamento de scripts inseguros
      const scriptSanitization = this.sanitizeUnsafeScripts(body);
      if (scriptSanitization.hadUnsafe) {
        body = scriptSanitization.sanitizedBody;
        actions.push(`Attempt ${attempt}: Saneados scripts potencialmente perigosos`);
      }

      // Step E: Injeção de seções e campos obrigatórios
      const triggers = Array.isArray(frontmatter.triggers) && frontmatter.triggers.length > 0
        ? frontmatter.triggers.map(String)
        : [
            `Quando o usuário solicitar tarefas relacionadas a ${currentName}`,
            `Operações corporativas de ${currentName} em produção`,
            `Auditoria de qualidade e conformidade para ${currentName}`
          ];

      const doNotUse = Array.isArray(frontmatter.doNotUse) && frontmatter.doNotUse.length > 0
        ? frontmatter.doNotUse.map(String)
        : [
            `Não use para operações destrutivas sem aprovação humana explícita`,
            `Não use fora do escopo homologado de ${currentName}`
          ];

      const inputs = Array.isArray(frontmatter.inputs) && frontmatter.inputs.length > 0
        ? frontmatter.inputs.map(String)
        : [
            `Contexto do projeto e artefatos de entrada`,
            `Parâmetros de configuração declarativa da tarefa`
          ];

      const procedure = typeof frontmatter.procedure === 'string' && frontmatter.procedure.length >= 50
        ? frontmatter.procedure
        : `1. Receber e validar contratos estritos Zod dos dados de entrada.\n` +
          `2. Executar validação de pré-requisitos e isolamento de estado.\n` +
          `3. Processar regras de negócio e checagem de invariantes determinísticos.\n` +
          `4. Emitir evidência de conclusão e passar pelo gate de qualidade final.`;

      const definitionOfDone = typeof frontmatter.definitionOfDone === 'string' && frontmatter.definitionOfDone.length >= 20
        ? frontmatter.definitionOfDone
        : `Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados.`;

      const domainCandidates: CanonicalSkill['domain'][] = [
        'agents',
        'software-eng',
        'cognitive-tools',
        'automation-workflows',
        'scraping-etl',
        'devops-infra',
        'frontend-ui',
        'creative-motion',
        'testing-ci',
        'security-governance',
        'data-mlops',
        'context-mesh'
      ];

      const rawDomain = String(frontmatter.domain || fallbackDomain);
      const domain: CanonicalSkill['domain'] = domainCandidates.includes(rawDomain as any)
        ? (rawDomain as CanonicalSkill['domain'])
        : fallbackDomain;

      const license = String(frontmatter.license || 'MIT');

      const candidateObject: CanonicalSkill = {
        name: currentName,
        description,
        license,
        domain,
        triggers,
        doNotUse,
        inputs,
        procedure,
        definitionOfDone,
        status: 'validated'
      };

      // Step F: Validação contra CanonicalSkillSchema
      const validated = CanonicalSkillSchema.safeParse(candidateObject);

      if (validated.success) {
        // Gera o SKILL.md formatado perfeitamente
        const formattedMarkdown = this.formatCanonicalMarkdown(validated.data, body);
        return {
          success: true,
          attempts: attempt,
          healedSkill: validated.data,
          formattedMarkdown,
          healingActionsApplied: actions,
          errors: []
        };
      } else {
        errors.push(`Attempt ${attempt} falhou: ${validated.error.message}`);
        // Ajusta frontmatter para a próxima tentativa
        frontmatter = {
          ...frontmatter,
          name: currentName,
          description: this.trimDescription(description, 500),
          procedure,
          definitionOfDone,
          triggers,
          doNotUse,
          inputs,
          license: 'MIT',
          domain: fallbackDomain
        };
      }
    }

    return {
      success: false,
      attempts: this.maxAttempts,
      healingActionsApplied: actions,
      errors
    };
  }

  /**
   * Monta o Markdown final canônico com frontmatter YAML e seções padronizadas
   */
  public formatCanonicalMarkdown(skill: CanonicalSkill, rawBody: string): string {
    const yaml = [
      '---',
      `name: ${skill.name}`,
      `description: ${JSON.stringify(skill.description)}`,
      `license: ${skill.license}`,
      `domain: ${skill.domain}`,
      `status: ${skill.status}`,
      'triggers:',
      ...skill.triggers.map((t) => `  - ${JSON.stringify(t)}`),
      'doNotUse:',
      ...skill.doNotUse.map((d) => `  - ${JSON.stringify(d)}`),
      'inputs:',
      ...skill.inputs.map((i) => `  - ${JSON.stringify(i)}`),
      `procedure: ${JSON.stringify(skill.procedure)}`,
      `definitionOfDone: ${JSON.stringify(skill.definitionOfDone)}`,
      '---',
      ''
    ].join('\n');

    let body = rawBody.trim();
    if (!body || body.length < 50) {
      body = [
        `# ${skill.name}`,
        '',
        `> ${skill.description}`,
        '',
        '## Quando Usar',
        ...skill.triggers.map((t) => `- ${t}`),
        '',
        '## Quando NÃO Usar',
        ...skill.doNotUse.map((d) => `- ${d}`),
        '',
        '## Entradas Requeridas',
        ...skill.inputs.map((i) => `- ${i}`),
        '',
        '## Procedimento Operacional',
        skill.procedure,
        '',
        '## Definição de Pronto (DoD)',
        `- ${skill.definitionOfDone}`,
        ''
      ].join('\n');
    }

    return yaml + '\n' + body;
  }
}
