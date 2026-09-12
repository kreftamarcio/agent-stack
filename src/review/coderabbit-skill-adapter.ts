import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import yaml from "js-yaml";
import { parseSkillRegistry, SkillManifest } from "../skills-registry/contract.js";

/**
 * 🐰 SKI — CODERABBIT ASSISTANT SKILL ADAPTER & ENGINE
 * Mapeamento e compilação de skills canônicas em regras e diretrizes
 * para o CodeRabbit atuar como assistente autônomo de Code Review.
 */

export const CodeRabbitCustomRuleSchema = z
  .object({
    name: z.string().min(2).max(100),
    prompt: z.string().min(10),
    rule: z.string().optional(),
    severity: z.enum(["critical", "high", "medium", "low", "info"]).default("high"),
  })
  .strict();

export type CodeRabbitCustomRule = z.infer<typeof CodeRabbitCustomRuleSchema>;

export const CodeRabbitPathInstructionSchema = z
  .object({
    path: z.string().min(1),
    instructions: z.string().min(10),
  })
  .strict();

export type CodeRabbitPathInstruction = z.infer<typeof CodeRabbitPathInstructionSchema>;

export const CodeRabbitConfigSchema = z
  .object({
    language: z.string().default("pt-BR"),
    tone_instructions: z.string().min(10),
    early_access: z.boolean().default(true),
    enable_free_tier: z.boolean().default(true),
    reviews: z.object({
      profile: z.enum(["assertive", "chill"]).default("assertive"),
      request_changes_workflow: z.boolean().default(true),
      high_level_summary: z.boolean().default(true),
      poem: z.boolean().default(false),
      review_status: z.boolean().default(true),
      collapse_walkthrough: z.boolean().default(false),
      auto_review: z.object({
        enabled: z.boolean().default(true),
        drafts: z.boolean().default(false),
        base_branches: z.array(z.string()).default(["main", "master"]),
      }),
      tools: z.record(z.unknown()).default({
        shellcheck: { enabled: true },
        "github-checks": { enabled: true },
        "ast-grep": { enabled: true },
        biome: { enabled: true },
      }),
      path_filters: z.array(z.string()).default([
        "!node_modules/**",
        "!dist/**",
        "!out/**",
        "!package-lock.json",
        "!**/*.min.js",
      ]),
      path_instructions: z.array(CodeRabbitPathInstructionSchema),
      custom_rules: z.array(CodeRabbitCustomRuleSchema),
    }),
    chat: z.object({
      auto_reply: z.boolean().default(true),
    }),
    knowledge_base: z.object({
      opt_out: z.boolean().default(false),
      learnings: z.object({ enabled: z.boolean().default(true) }),
      issues: z.object({ enabled: z.boolean().default(true) }),
    }),
  })
  .strict();

export type CodeRabbitConfig = z.infer<typeof CodeRabbitConfigSchema>;

export class CodeRabbitSkillAdapter {
  private registryPath: string;

  constructor(baseDir: string = process.cwd()) {
    this.registryPath = join(baseDir, ".agents", "skills", "registry.json");
  }

  /**
   * Carrega skills registradas no catálogo SKI
   */
  public loadCatalogSkills(): SkillManifest[] {
    if (!existsSync(this.registryPath)) {
      return [];
    }
    const raw = JSON.parse(readFileSync(this.registryPath, "utf8"));
    const parsed = parseSkillRegistry(raw);
    return parsed.skills;
  }

  /**
   * Extrai regras customizadas canônicas baseadas nas skills auditadas do repositório
   */
  public extractRulesFromSkills(skills?: SkillManifest[]): CodeRabbitCustomRule[] {
    const catalog = skills || this.loadCatalogSkills();
    const rules: CodeRabbitCustomRule[] = [
      {
        name: "strict-contract-zod-boundary",
        severity: "critical",
        prompt:
          "Verifique rigorosamente se todas as fronteiras de I/O externo (requisições HTTP, parâmetros de rota, webhooks n8n/ClickUp, respostas de LLM) possuem validação em tempo de execução com schemas Zod estritos (.strict() ou safeParse). Bloqueie acessos diretos a objetos 'any' ou payloads não tipados.",
      },
      {
        name: "safe-ascii-regex-ranges",
        severity: "critical",
        prompt:
          "Inspecione expressões regulares procurando faixas de caracteres corrompidas ou invertidas como [A-Za-9] ou [z-a]. Exija ranges ASCII canônicos estritos: [0-9a-zA-Z] ou [a-zA-Z0-9]. Falhas de range quebram a execução no V8/Node.js.",
      },
      {
        name: "circuit-breaker-retry-limit",
        severity: "high",
        prompt:
          "Garantir que nenhum loop, retentativa de rede ou chamada a LLM/API execute sem teto de tentativas (maxAttempts <= 3), backoff exponencial e circuit breaker explícito. Rejeite loops infinitos ('while(true)') sem cláusula de aborto e temporizador.",
      },
      {
        name: "zero-identity-credential-leakage",
        severity: "critical",
        prompt:
          "Verifique ausência absoluta de segredos hardcoded (chaves de API, PATs do GitHub, senhas, tokens de autenticação) e garanta higienização de qualquer identidade pessoal ou e-mail pessoal não corporativo no código ou nos commits.",
      },
      {
        name: "deterministic-testing-parity",
        severity: "high",
        prompt:
          "Para qualquer alteração de regra de negócio, reconciliador ou engine, exija testes unitários automatizados com asserções estritas (.test.ts). Novas features sem suíte de testes correspondente devem ter o PR bloqueado.",
      },
      {
        name: "clean-code-complexity-control",
        severity: "medium",
        prompt:
          "Sinalize funções com complexidade ciclomática excessiva (> 10), funções maiores que 60 linhas sem divisão em submódulos coesos, ou uso de flags booleanas de controle que indiquem violação de SRP (Single Responsibility Principle).",
      },
      {
        name: "anti-hallucination-fail-closed",
        severity: "critical",
        prompt:
          "Em engines de IA e agentes, rejeite qualquer comportamento onde respostas geradas sejam assumidas como verdadeiras sem validação determinística prévia. Implemente fail-closed em caso de incerteza ou schema inválido.",
      },
    ];

    // Se houver skills específicas registradas no catálogo, mapeia regras adicionais
    const hasSemgrep = catalog.some((s) => s.id.includes("semgrep"));
    if (hasSemgrep) {
      rules.push({
        name: "semgrep-static-security-alignment",
        severity: "high",
        prompt:
          "Valide código TypeScript/JavaScript contra padrões OWASP Top 10 (prevenção de SSRF, injeção de SQL, path traversal e prototype pollution).",
      });
    }

    const hasPerformance = catalog.some((s) => s.id.includes("sql-optimizer") || s.id.includes("performance"));
    if (hasPerformance) {
      rules.push({
        name: "resource-performance-guard",
        severity: "medium",
        prompt:
          "Inspecione operações síncronas pesadas em I/O (readFileSync em loops críticos) e garanta streams, chunks controlados ou operações assíncronas concorrentes com teto (p-limit/chunks).",
      });
    }

    return rules.map((r) => CodeRabbitCustomRuleSchema.parse(r));
  }

  /**
   * Gera instruções por caminho específicas para o repositório SKI
   */
  public generatePathInstructions(): CodeRabbitPathInstruction[] {
    const instructions: CodeRabbitPathInstruction[] = [
      {
        path: "src/review/**/*.ts",
        instructions:
          "Checklist para Reconciliação e Review:\n" +
          "- Garantir contratos estritos Zod em todas as interfaces públicas.\n" +
          "- Verificar que o regex canônico do ClickUp compila sem ranges invertidos.\n" +
          "- Validar resiliência com circuit breaker após 3 falhas.\n" +
          "- Nunca permitir que o revisor aprove automaticamente código sem diff ou evidência.",
      },
      {
        path: "src/scraper/**/*.ts",
        instructions:
          "Checklist para Scraper e Engines:\n" +
          "- Sanitizar identidades com sanitizeIdentity antes de avaliar ou persistir.\n" +
          "- Respeitar limites de concorrência e tratar rate limits com retry-after.\n" +
          "- Nunca enviar tokens mock em requisições reais da API do GitHub.\n" +
          "- Validar candidatos raspados contra ScrapedSkillCandidateSchema.",
      },
      {
        path: "src/skills-registry/**/*.ts",
        instructions:
          "Checklist para Registro de Skills:\n" +
          "- maxAttempts <= 3 é invariante não negociável.\n" +
          "- evidenceRequired deve ser estritamente true.\n" +
          "- status 'validated' requer aprovação adversarial comprovada.\n" +
          "- Manter paridade estrita entre o arquivo físico e o manifesto.",
      },
      {
        path: "scripts/**/*.ts",
        instructions:
          "Checklist para Scripts e CLI:\n" +
          "- Carregar variáveis de ambiente com process.loadEnvFile de forma segura.\n" +
          "- Retornar exit code 1 em caso de erro fatal com mensagens de erro claras.\n" +
          "- Não expor credenciais em logs ou saídas do console.",
      },
      {
        path: ".agents/skills/**/*.md",
        instructions:
          "Checklist para SKILL.md de Agentes:\n" +
          "- Frontmatter YAML obrigatório com name e description discriminante.\n" +
          "- Procedimentos operacionais executáveis em blocos de código.\n" +
          "- Seções de limitações e casos de recusa (When not to use).\n" +
          "- Score estrutural mínimo de 4/8.",
      },
    ];

    return instructions.map((i) => CodeRabbitPathInstructionSchema.parse(i));
  }

  /**
   * Gera a configuração completa do CodeRabbit
   */
  public generateConfig(overrides: Partial<CodeRabbitConfig> = {}): CodeRabbitConfig {
    const customRules = this.extractRulesFromSkills();
    const pathInstructions = this.generatePathInstructions();

    const config: CodeRabbitConfig = {
      language: overrides.language || "pt-BR",
      tone_instructions:
        overrides.tone_instructions ||
        "Atue como o Assistente Principal de Engenharia e Code Review do Q1 Agent Stack. " +
        "Seja direto, assertivo e foque na causa raiz. Mostre sempre o diff exato da correção. " +
        "Prioridades: 1. Segurança e Segredos > 2. Bugs e Quebras de Contrato > 3. Desempenho e Circuit Breaker > 4. Estilo. " +
        "Não tolere código sem validação de tipos em fronteiras externas nem regex com ranges ASCII corrompidos.",
      early_access: overrides.early_access ?? true,
      enable_free_tier: overrides.enable_free_tier ?? true,
      reviews: {
        profile: overrides.reviews?.profile ?? "assertive",
        request_changes_workflow: overrides.reviews?.request_changes_workflow ?? true,
        high_level_summary: overrides.reviews?.high_level_summary ?? true,
        poem: overrides.reviews?.poem ?? false,
        review_status: overrides.reviews?.review_status ?? true,
        collapse_walkthrough: overrides.reviews?.collapse_walkthrough ?? false,
        auto_review: overrides.reviews?.auto_review ?? {
          enabled: true,
          drafts: false,
          base_branches: ["main", "master"],
        },
        tools: overrides.reviews?.tools ?? {
          shellcheck: { enabled: true },
          "github-checks": { enabled: true },
          "ast-grep": { enabled: true },
          biome: { enabled: true },
        },
        path_filters: overrides.reviews?.path_filters ?? [
          "!node_modules/**",
          "!dist/**",
          "!out/**",
          "!package-lock.json",
          "!**/*.min.js",
        ],
        path_instructions: overrides.reviews?.path_instructions ?? pathInstructions,
        custom_rules: overrides.reviews?.custom_rules ?? customRules,
      },
      chat: overrides.chat ?? {
        auto_reply: true,
      },
      knowledge_base: overrides.knowledge_base ?? {
        opt_out: false,
        learnings: { enabled: true },
        issues: { enabled: true },
      },
    };

    return CodeRabbitConfigSchema.parse(config);
  }

  /**
   * Exporta a configuração para formato YAML válido
   */
  public exportToYaml(config?: CodeRabbitConfig): string {
    const targetConfig = config || this.generateConfig();
    const yamlString = yaml.dump(targetConfig, {
      indent: 2,
      lineWidth: 120,
      noRefs: true,
      quotingType: '"',
    });

    return `# ================================================================================\n` +
      `# 🐰 CODERABBIT CONFIGURATION — Q1 AGENT STACK / SKI\n` +
      `# Gerado automaticamente pelo CodeRabbitSkillAdapter a partir do catálogo de skills\n` +
      `# ================================================================================\n\n` +
      yamlString;
  }

  /**
   * Sincroniza e escreve o arquivo .coderabbit.yaml no disco
   */
  public syncToFile(outputPath?: string): {
    success: boolean;
    path: string;
    rulesCount: number;
    pathInstructionsCount: number;
  } {
    const finalPath = outputPath || join(process.cwd(), ".coderabbit.yaml");
    const config = this.generateConfig();
    const yamlContent = this.exportToYaml(config);

    writeFileSync(finalPath, yamlContent, "utf8");

    return {
      success: true,
      path: finalPath,
      rulesCount: config.reviews.custom_rules.length,
      pathInstructionsCount: config.reviews.path_instructions.length,
    };
  }

  /**
   * Constrói o System Prompt canônico para o CodeRabbit atuar como assistente
   */
  public generateAssistantPrompt(): string {
    const rules = this.extractRulesFromSkills();
    const ruleBullets = rules.map((r) => `- **[${r.severity.toUpperCase()}] ${r.name}**: ${r.prompt}`).join("\n");

    return (
      `# CodeRabbit AI Assistant — Q1 Agent Stack & SKI Guidelines\n\n` +
      `Você é o assistente canônico de Code Review e Engenharia do ecossistema SKI.\n` +
      `Ao analisar Pull Requests, commits e código-fonte, aplique com rigor absoluto:\n\n` +
      `## Invariantes e Regras Estritas:\n` +
      `${ruleBullets}\n\n` +
      `## Diretrizes Operacionais:\n` +
      `1. Sempre apresente o bloco de código corrigido em diff markdown acionável.\n` +
      `2. Valide se novos nós ou serviços respeitam idempotência e circuit breaker (max 3 retentativas).\n` +
      `3. Nunca aprove alterações que degradem a cobertura de testes da suíte automatizada.\n` +
      `4. Em dúvidas sobre schemas, exija validação estrita com Zod (fail-closed).\n`
    );
  }
}
