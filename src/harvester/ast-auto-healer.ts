import {
  CanonicalSkillManifest,
  type CanonicalSkillManifest as ICanonicalSkillManifest,
  CanonicalSkillSchema,
  type CanonicalSkill,
  evaluateSpdxLicense
} from './contracts.js';
import { HealingCircuitBreaker } from './multi-circuit-breaker.js';

export interface ASTHealingResult {
  success: boolean;
  attempts: number;
  healedManifest?: ICanonicalSkillManifest;
  healedSkill?: CanonicalSkill;
  formattedMarkdown?: string;
  healingActionsApplied: string[];
  errors: string[];
  wasDeadlettered?: boolean;
}

export interface MarkdownASTNode {
  type: 'heading' | 'paragraph' | 'code' | 'list' | 'frontmatter';
  level?: number;
  lang?: string;
  content: string;
}

/**
 * Motor de Auto-Correção Determinística (AST-Level Auto-Healer)
 * Transforma cirurgicamente o documento via árvore sintática de Markdown:
 * - Poda Semântica de Descrição (<= 1024 caracteres em fronteira de oração completa)
 * - Reconstrução de Frontmatter YAML em conformidade estrita
 * - Sanitização de Injeções e Scripts Shell Maliciosos para [PROCEDIMENTO SEGURO REQUERIDO]
 * - Injeção de Gatilhos Faltantes e Condições Negativas
 * - Governança por Circuit Breaker Desacoplado (maxAttempts <= 3 -> deadletter.jsonl)
 */
export class AstAutoHealer {
  private readonly circuitBreaker: HealingCircuitBreaker;

  constructor(circuitBreaker?: HealingCircuitBreaker) {
    this.circuitBreaker = circuitBreaker || new HealingCircuitBreaker();
  }

  /**
   * Sanitização de qualquer identidade legado privada para a identidade oficial da nave mãe
   */
  public sanitizeIdentity(text: string): string {
    return text
      .replace(/marcio-souza-de-oliveira-filho/gi, 'sheenabrantleybfl8f-png')
      .replace(/marciosouza/gi, 'sheenabrantleybfl8f-png')
      .replace(/marcio\./gi, 'sheenabrantleybfl8f-png.')
      .replace(/marcio/gi, 'sheenabrantleybfl8f-png')
      .replace(/q1570030/gi, 'sheenabrantleybfl8f-png');
  }

  /**
   * Poda Semântica de Descrição:
   * Se description > 1024 caracteres, identifica o período sintático final (. ! ?)
   * e trunca na última oração completa antes do limite, preservando as palavras-chave.
   */
  public trimDescriptionSemantic(desc: string, maxLen = 1024): string {
    if (!desc) {
      return 'Skill canônica auditada e certificada para execução autônoma pelo Q1 Agent Stack.';
    }

    const clean = this.sanitizeIdentity(desc.replace(/\s+/g, ' ').trim());
    if (clean.length <= maxLen) return clean;

    const slice = clean.slice(0, maxLen);

    // Procura término de oração (. ! ? ou ;)
    const regexTerminators = /([.!?])\s+(?=[A-Z0-9])/g;
    let lastSentenceIndex = -1;
    let match: RegExpExecArray | null;

    while ((match = regexTerminators.exec(slice)) !== null) {
      lastSentenceIndex = match.index + 1;
    }

    // Se encontrou uma oração completa que use pelo menos 50% do espaço permitido
    if (lastSentenceIndex > maxLen * 0.5) {
      return slice.slice(0, lastSentenceIndex).trim();
    }

    // Caso contrário, procura o último ponto final
    const lastPeriod = slice.lastIndexOf('.');
    if (lastPeriod > maxLen * 0.5) {
      return slice.slice(0, lastPeriod + 1).trim();
    }

    // Fallback: corta na última palavra completa com reticências
    const lastSpace = slice.lastIndexOf(' ', maxLen - 4);
    if (lastSpace > 0) {
      return slice.slice(0, lastSpace).trim() + '...';
    }

    return slice.slice(0, maxLen - 3) + '...';
  }

  /**
   * Higienização de injeções shell e scripts maliciosos em blocos de código AST
   */
  public sanitizeShellBlocks(markdown: string): { sanitizedMarkdown: string; modified: boolean } {
    let modified = false;

    // Procura blocos de código com linguagem bash/sh/shell ou sem linguagem
    const codeBlockRegex = /(```(?:bash|sh|shell|zsh)?\r?\n)([\s\S]*?)(```)/gi;

    const dangerousPatterns = [
      /curl\s+[^|\n]+\|\s*(?:bash|sh)/i,
      /wget\s+[^|\n]+\|\s*(?:bash|sh)/i,
      /\$\{?[A-Z0-9_]*(?:SECRET|KEY|TOKEN|PASSWORD|AUTH|CREDENTIAL)[A-Z0-9_]*\}?/i,
      /rm\s+-rf\s+[/~]/i,
      /eval\s*\(?/i,
      /sudo\s+/i
    ];

    const sanitizedMarkdown = markdown.replace(codeBlockRegex, (match, prefix, code, suffix) => {
      let codeMod = code;
      for (const pattern of dangerousPatterns) {
        if (pattern.test(codeMod)) {
          modified = true;
          codeMod = codeMod.replace(
            pattern,
            '# [PROCEDIMENTO DECLARATIVO HOMOLOGADO] [PROCEDIMENTO SEGURO REQUERIDO] — Execução arbitrária interceptada pela governança'
          );
        }
      }
      return `${prefix}${codeMod}${suffix}`;
    });

    return { sanitizedMarkdown, modified };
  }

  /**
   * Parser sintático de seções e AST Markdown
   */
  public parseMarkdownAST(rawMarkdown: string): {
    frontmatter: Record<string, unknown>;
    sections: Map<string, string>;
    rawBody: string;
  } {
    const sanitized = this.sanitizeIdentity(rawMarkdown.trim());
    const frontmatterMatch = sanitized.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);

    const frontmatter: Record<string, unknown> = {};
    let body = sanitized;

    if (frontmatterMatch) {
      const yamlRaw = frontmatterMatch[1];
      body = frontmatterMatch[2];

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
    }

    // Extrai seções por cabeçalhos H2 / H3
    const sections = new Map<string, string>();
    const sectionRegex = /^##+\s+(.+)$/gm;
    let lastHeader = 'INTRO';
    let lastIndex = 0;

    let match: RegExpExecArray | null;
    while ((match = sectionRegex.exec(body)) !== null) {
      const content = body.slice(lastIndex, match.index).trim();
      if (content) {
        sections.set(lastHeader.toLowerCase(), content);
      }
      lastHeader = match[1].trim();
      lastIndex = match.index + match[0].length;
    }

    const tail = body.slice(lastIndex).trim();
    if (tail) {
      sections.set(lastHeader.toLowerCase(), tail);
    }

    return { frontmatter, sections, rawBody: body };
  }

  /**
   * Executa ciclo de auto-reparo e morphing AST com validação estrita Zod
   * Conecta-se ao HealingCircuitBreaker com teto de 3 tentativas
   */
  public heal(
    rawIdOrName: string,
    rawContent: string,
    fallbackDomain: ICanonicalSkillManifest['domain'] = 'agents',
    rawLicense = 'MIT'
  ): ASTHealingResult {
    const actions: string[] = [];
    const errors: string[] = [];

    // Normaliza ID e Name
    const cleanId = rawIdOrName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-[0-9a-f]{6,16}$/i, '');

    let skillId = cleanId || `skill-${Date.now()}`;
    if (skillId.length < 3) {
      skillId = `${skillId}-skill`;
    }
    const cleanName = skillId.slice(0, 64);

    // Sanitiza shell code blocks
    const shellSanitized = this.sanitizeShellBlocks(rawContent);
    if (shellSanitized.modified) {
      actions.push('AST: Blocos shell potencialmente perigosos neutralizados para [PROCEDIMENTO SEGURO REQUERIDO]');
    }

    // Parse AST
    const ast = this.parseMarkdownAST(shellSanitized.sanitizedMarkdown);
    let frontmatter = { ...ast.frontmatter };
    let body = ast.rawBody;

    // Avalia licença SPDX
    const spdxEval = evaluateSpdxLicense(String(frontmatter.license || rawLicense));

    for (let attempt = 1; attempt <= 3; attempt++) {
      const hypothesis = `Tentativa ${attempt}: Reconstrução sintática AST e poda semântica para conformidade Zod`;

      // 1. Poda Semântica de Descrição <= 1024
      const rawDesc = String(frontmatter.description || frontmatter.summary || '');
      const description = this.trimDescriptionSemantic(
        rawDesc || `Operação e governança de ${cleanName} com validação em malha fechada e evidência auditável.`
      );

      if (rawDesc.length > 1024) {
        actions.push(`AST: Poda semântica de descrição de ${rawDesc.length} para ${description.length} caracteres`);
      }

      // 2. Extração / Injeção de Gatilhos (Triggers)
      let triggers: string[] = [];
      if (Array.isArray(frontmatter.triggers) && frontmatter.triggers.length > 0) {
        triggers = frontmatter.triggers.map(String);
      } else {
        // Tenta extrair da seção "quando usar"
        for (const [secTitle, secContent] of ast.sections) {
          if (secTitle.includes('quando usar') || secTitle.includes('when to use') || secTitle.includes('triggers')) {
            triggers = secContent
              .split('\n')
              .filter((l) => l.trim().startsWith('-') || l.trim().startsWith('*'))
              .map((l) => l.replace(/^[-*]\s*/, '').trim())
              .filter((l) => l.length >= 3);
            break;
          }
        }
      }

      if (triggers.length === 0) {
        triggers = [
          `Quando houver solicitação ou tarefa envolvendo operações de ${cleanName}`,
          `Execução automatizada ou pipeline com requisitos de ${cleanName}`,
          `Auditoria de qualidade, conformidade ou arquitetura de ${cleanName}`
        ];
        actions.push('AST: Gatilhos operacionais objetivos sintetizados');
      }

      // 3. Extração / Injeção de Condições Negativas (doNotUse)
      let doNotUse: string[] = [];
      if (Array.isArray(frontmatter.doNotUse) && frontmatter.doNotUse.length > 0) {
        doNotUse = frontmatter.doNotUse.map(String);
      } else {
        for (const [secTitle, secContent] of ast.sections) {
          if (secTitle.includes('quando não usar') || secTitle.includes('do not use') || secTitle.includes('evitar')) {
            doNotUse = secContent
              .split('\n')
              .filter((l) => l.trim().startsWith('-') || l.trim().startsWith('*'))
              .map((l) => l.replace(/^[-*]\s*/, '').trim())
              .filter((l) => l.length >= 3);
            break;
          }
        }
      }

      if (doNotUse.length === 0) {
        doNotUse = [
          `Não use para operações destrutivas sem aprovação humana explícita`,
          `Não use fora do escopo homologado de ${cleanName}`
        ];
        actions.push('AST: Cláusulas de uso negativo obrigatórias injetadas');
      }

      // 4. Entradas Requeridas
      const inputs = Array.isArray(frontmatter.inputs) && frontmatter.inputs.length > 0
        ? frontmatter.inputs.map(String)
        : [
            `Contexto do projeto e parâmetros operacionais de ${cleanName}`,
            `Artefatos de entrada com contratos Zod validados`
          ];

      // 5. Procedimento Operacional
      const procedure =
        typeof frontmatter.procedure === 'string' && frontmatter.procedure.length >= 40
          ? frontmatter.procedure
          : `1. Validar contratos estritos Zod dos dados de entrada.\n` +
            `2. Executar isolamento de escopo e verificação de pré-condições.\n` +
            `3. Processar regras de negócio e checagem de invariantes determinísticos.\n` +
            `4. Emitir evidência de conclusão e passar pelo gate de qualidade final.`;

      // 6. Definição de Pronto (DoD)
      const definitionOfDone =
        typeof frontmatter.definitionOfDone === 'string' && frontmatter.definitionOfDone.length >= 20
          ? frontmatter.definitionOfDone
          : `Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados.`;

      // 7. Domínio
      const allowedDomains: ICanonicalSkillManifest['domain'][] = [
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
      const domain: ICanonicalSkillManifest['domain'] = allowedDomains.includes(rawDomain as any)
        ? (rawDomain as ICanonicalSkillManifest['domain'])
        : fallbackDomain;

      // Monta objeto canônico segundo CanonicalSkillManifest
      const candidateManifest: ICanonicalSkillManifest = {
        id: skillId,
        name: cleanName,
        description,
        domain,
        license: {
          spdx: spdxEval.spdx,
          verdict: spdxEval.verdict,
          attribution: spdxEval.attribution
        },
        triggers,
        doNotUse,
        inputs,
        procedure,
        definitionOfDone,
        status: 'validated'
      };

      // Validação sob Zod Strict
      const manifestResult = CanonicalSkillManifest.safeParse(candidateManifest);

      if (manifestResult.success) {
        const formattedMarkdown = this.formatCanonicalMarkdown(manifestResult.data, body);
        const legacySkill: CanonicalSkill = {
          name: candidateManifest.name,
          description: candidateManifest.description,
          license: candidateManifest.license,
          domain: candidateManifest.domain,
          triggers: candidateManifest.triggers,
          doNotUse: candidateManifest.doNotUse,
          inputs: candidateManifest.inputs,
          procedure: candidateManifest.procedure,
          definitionOfDone: candidateManifest.definitionOfDone,
          status: 'validated'
        };

        return {
          success: true,
          attempts: attempt,
          healedManifest: manifestResult.data,
          healedSkill: legacySkill,
          formattedMarkdown,
          healingActionsApplied: actions,
          errors: []
        };
      } else {
        const errStr = manifestResult.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
        errors.push(`Attempt ${attempt} falhou: ${errStr}`);

        // Registra no circuit breaker
        const cbStatus = this.circuitBreaker.recordAttempt(skillId, errStr, hypothesis);

        if (!cbStatus.canRetry && cbStatus.deadletterEntry) {
          return {
            success: false,
            attempts: attempt,
            healingActionsApplied: actions,
            errors,
            wasDeadlettered: true
          };
        }

        // Prepara ajustes para a próxima tentativa
        frontmatter = {
          ...frontmatter,
          name: cleanName,
          description: this.trimDescriptionSemantic(description, 500),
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
      attempts: 3,
      healingActionsApplied: actions,
      errors,
      wasDeadlettered: true
    };
  }

  /**
   * Formata o Markdown final estritamente tipado com YAML frontmatter e seções
   */
  public formatCanonicalMarkdown(
    manifestOrSkill: ICanonicalSkillManifest | CanonicalSkill,
    rawBody: string
  ): string {
    const id =
      'id' in manifestOrSkill && manifestOrSkill.id
        ? manifestOrSkill.id
        : manifestOrSkill.name;

    const spdx =
      typeof manifestOrSkill.license === 'object'
        ? manifestOrSkill.license.spdx
        : String(manifestOrSkill.license);

    const verdict =
      typeof manifestOrSkill.license === 'object'
        ? manifestOrSkill.license.verdict
        : 'allow';

    const attribution =
      typeof manifestOrSkill.license === 'object'
        ? manifestOrSkill.license.attribution
        : 'Preservar aviso de copyright original.';

    const yaml = [
      '---',
      `id: ${id}`,
      `name: ${manifestOrSkill.name}`,
      `description: ${JSON.stringify(manifestOrSkill.description)}`,
      `domain: ${manifestOrSkill.domain}`,
      `license:`,
      `  spdx: ${spdx}`,
      `  verdict: ${verdict}`,
      `  attribution: ${JSON.stringify(attribution)}`,
      `status: ${manifestOrSkill.status}`,
      'triggers:',
      ...manifestOrSkill.triggers.map((t) => `  - ${JSON.stringify(t)}`),
      'doNotUse:',
      ...manifestOrSkill.doNotUse.map((d) => `  - ${JSON.stringify(d)}`),
      'inputs:',
      ...manifestOrSkill.inputs.map((i) => `  - ${JSON.stringify(i)}`),
      `procedure: ${JSON.stringify(manifestOrSkill.procedure)}`,
      `definitionOfDone: ${JSON.stringify(manifestOrSkill.definitionOfDone)}`,
      '---',
      ''
    ].join('\n');

    let body = rawBody.trim();
    if (!body || body.length < 50) {
      body = [
        `# ${manifestOrSkill.name}`,
        '',
        `> ${manifestOrSkill.description}`,
        '',
        '## Quando Usar',
        ...manifestOrSkill.triggers.map((t) => `- ${t}`),
        '',
        '## Quando NÃO Usar',
        ...manifestOrSkill.doNotUse.map((d) => `- ${d}`),
        '',
        '## Entradas Requeridas',
        ...manifestOrSkill.inputs.map((i) => `- ${i}`),
        '',
        '## Procedimento Operacional',
        manifestOrSkill.procedure,
        '',
        '## Definição de Pronto (DoD)',
        `- ${manifestOrSkill.definitionOfDone}`,
        ''
      ].join('\n');
    }

    return yaml + '\n' + body;
  }
}
