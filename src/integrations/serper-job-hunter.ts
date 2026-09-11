import { z } from 'zod';
import { createHash } from 'node:crypto';

/**
 * ============================================================================
 * CONTRATOS ESTRITOS ZOD — SERPER JOB HUNTER
 * ============================================================================
 */

export const SerperJobQuerySchema = z.object({
  q: z.string().min(1, 'A query de busca não pode ser vazia'),
  gl: z.string().default('br'),
  hl: z.string().default('pt-br'),
  tbs: z.string().default('qdr:d'), // Últimas 24 horas por padrão
  page: z.number().int().min(1).max(10).default(1),
  num: z.number().int().min(1).max(100).default(10)
});

export type SerperJobQuery = z.infer<typeof SerperJobQuerySchema>;

export const SerperOrganicItemSchema = z.object({
  title: z.string().min(1),
  link: z.string().url(),
  snippet: z.string().optional().default(''),
  date: z.string().optional().default(''),
  position: z.number().optional()
}).passthrough();

export type SerperOrganicItem = z.infer<typeof SerperOrganicItemSchema>;

export const SerperSingleQueryResponseSchema = z.object({
  searchParameters: z.record(z.any()).optional(),
  organic: z.array(SerperOrganicItemSchema).optional().default([]),
  credits: z.number().optional()
}).passthrough();

export const SerperBatchResponseSchema = z.union([
  z.array(SerperSingleQueryResponseSchema),
  SerperSingleQueryResponseSchema
]);

export type SerperBatchResponse = z.infer<typeof SerperBatchResponseSchema>;

export const JobCategoryEnum = z.enum([
  'PCD_AFIRMATIVA',
  'FULLSTACK_NODE_TS',
  'FRONTEND_REACT',
  'BACKEND_DATA_SYSTEMS',
  'TECH_GENERAL',
  'NON_TECH_DISCARDED'
]);

export type JobCategory = z.infer<typeof JobCategoryEnum>;

export const CleanJobListingSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  cleanTitle: z.string().min(1),
  company: z.string(),
  url: z.string().url(),
  publishedDate: z.string(),
  snippet: z.string(),
  source: z.enum(['LINKEDIN', 'GUPY', 'GREENHOUSE', 'OUTROS']),
  category: JobCategoryEnum,
  isPcd: z.boolean(),
  isRemote: z.boolean(),
  tags: z.array(z.string())
});

export type CleanJobListing = z.infer<typeof CleanJobListingSchema>;

export const JobHunterStateSchema = z.object({
  queries: z.array(SerperJobQuerySchema),
  rawCount: z.number(),
  deduplicatedCount: z.number(),
  qualifiedCount: z.number(),
  discardedCount: z.number(),
  jobs: z.array(CleanJobListingSchema),
  timestamp: z.string()
});

export type JobHunterState = z.infer<typeof JobHunterStateSchema>;

/**
 * ============================================================================
 * CIRCUIT BREAKER & RESILIÊNCIA DE REDE
 * ============================================================================
 */
export class CircuitBreaker {
  private failureCount = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private lastStateChange = Date.now();

  constructor(
    private readonly failureThreshold = 3,
    private readonly resetTimeoutMs = 15000
  ) {}

  public recordSuccess(): void {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  public recordFailure(): void {
    this.failureCount++;
    if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
      this.lastStateChange = Date.now();
    }
  }

  public canExecute(): boolean {
    if (this.state === 'CLOSED') return true;
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastStateChange > this.resetTimeoutMs) {
        this.state = 'HALF_OPEN';
        return true;
      }
      return false;
    }
    return true;
  }

  public getState(): 'CLOSED' | 'OPEN' | 'HALF_OPEN' {
    return this.state;
  }

  public reset(): void {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }
}

/**
 * ============================================================================
 * REGRAS DE HIGIENIZAÇÃO, CLASSIFICAÇÃO E FILTRAGEM
 * ============================================================================
 */

const NON_TECH_EXCLUSIONS = [
  'zeladoria',
  'auxiliar de zeladoria',
  'montador',
  'porteiro',
  'portaria',
  'vigilante',
  'servente',
  'limpeza',
  'auxiliar de producao',
  'auxiliar de produção',
  'motorista',
  'operador de empilhadeira',
  'auxiliar administrativo geral'
];

export function cleanJobUrl(rawUrl: string): string {
  try {
    const urlObj = new URL(rawUrl);
    // Remove query parameters de tracking
    const trackingParams = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'jobBoardSource',
      'source',
      'refId',
      'trackingId',
      'position',
      'pageNum'
    ];
    for (const param of trackingParams) {
      urlObj.searchParams.delete(param);
    }
    // Para URLs do Gupy: manter apenas a URL base da vaga se não houver outros params necessários
    return urlObj.toString();
  } catch {
    return rawUrl;
  }
}

export function extractCompanyAndCleanTitle(title: string): { cleanTitle: string; company: string } {
  // Padrões comuns:
  // "Página da Vaga | Desenvolvedor FrontEnd React - Sênior - FCamara"
  // "Senior Software Engineer - LanceSoft, Inc. - LinkedIn"
  // "Engenheiro (a) de Software at LEVTY - 4465862254"
  // "Especialista FrontEnd – Design System - Caju - Gupy"
  let cleaned = title
    .replace(/^Página da Vaga\s*\|\s*/i, '')
    .replace(/\s*\|\s*LinkedIn\s*(Jobs)?$/i, '')
    .replace(/\s*-\s*LinkedIn$/i, '')
    .replace(/\s*-\s*Gupy$/i, '')
    .replace(/\s*-\s*Portal Gupy$/i, '')
    .trim();

  let company = 'Confidencial / Não especificada';

  if (cleaned.includes(' at ')) {
    const parts = cleaned.split(' at ');
    cleaned = parts[0].trim();
    company = parts.slice(1).join(' at ').replace(/-\s*\d+$/, '').trim();
  } else if (cleaned.includes(' na empresa ')) {
    const parts = cleaned.split(' na empresa ');
    cleaned = parts[0].trim();
    company = parts[1].split('—')[0].split('-')[0].trim();
  } else if (cleaned.includes(' - ')) {
    const parts = cleaned.split(' - ');
    if (parts.length >= 2) {
      company = parts[parts.length - 1].trim();
      cleaned = parts.slice(0, parts.length - 1).join(' - ').trim();
    }
  }

  return { cleanTitle: cleaned, company };
}

export function detectSource(url: string): 'LINKEDIN' | 'GUPY' | 'GREENHOUSE' | 'OUTROS' {
  if (url.includes('linkedin.com')) return 'LINKEDIN';
  if (url.includes('gupy.io')) return 'GUPY';
  if (url.includes('greenhouse.io')) return 'GREENHOUSE';
  return 'OUTROS';
}

export function isNonTechDiscard(title: string, url: string): boolean {
  const lowerTitle = title.toLowerCase();
  
  // Descartar páginas de busca genéricas que não são vagas reais
  if (url.includes('portal.gupy.io/job-search') || url.includes('/job-search/term=')) {
    return true;
  }
  if (url.includes('linkedin.com/jobs/search')) {
    return true;
  }

  for (const exclusion of NON_TECH_EXCLUSIONS) {
    if (lowerTitle.includes(exclusion)) {
      return true;
    }
  }

  return false;
}

export function classifyJob(title: string, snippet: string): {
  category: JobCategory;
  isPcd: boolean;
  isRemote: boolean;
  tags: string[];
} {
  const combined = `${title} ${snippet}`.toLowerCase();
  const tags: string[] = [];

  // Verificação PCD
  const isPcd = /pcd|defici[eê]ncia|afirmativ/i.test(combined);
  if (isPcd) tags.push('PCD/Afirmativa');

  // Verificação Remoto
  const isRemote = /remot[oa]|remote|home office|teletrabalho|qualquer lugar/i.test(combined);
  if (isRemote) tags.push('Remoto');

  // Detecção de Stacks
  if (/typescript|\bts\b/i.test(combined)) tags.push('TypeScript');
  if (/javascript|\bjs\b/i.test(combined)) tags.push('JavaScript');
  if (/react/i.test(combined)) tags.push('React');
  if (/node(\.js)?/i.test(combined)) tags.push('Node.js');
  if (/next(\.js)?/i.test(combined)) tags.push('Next.js');
  if (/angular/i.test(combined)) tags.push('Angular');
  if (/python/i.test(combined)) tags.push('Python');
  if (/java\b/i.test(combined) && !/javascript/i.test(combined)) tags.push('Java');
  if (/\.net|c#/i.test(combined)) tags.push('.NET/C#');
  if (/fullstack|full\s*stack/i.test(combined)) tags.push('Full Stack');
  if (/design system/i.test(combined)) tags.push('Design System');

  let category: JobCategory = 'TECH_GENERAL';

  if (isPcd) {
    category = 'PCD_AFIRMATIVA';
  } else if (/fullstack|full\s*stack|node/i.test(combined)) {
    category = 'FULLSTACK_NODE_TS';
  } else if (/react|frontend|front-end|angular/i.test(combined)) {
    category = 'FRONTEND_REACT';
  } else if (/dados|data|backend|engenheiro|systems/i.test(combined)) {
    category = 'BACKEND_DATA_SYSTEMS';
  }

  return { category, isPcd, isRemote, tags };
}

/**
 * ============================================================================
 * MOTOR PIPELINE ORIENTADO A GRAFO (DAG IDEMPOTENTE)
 * ============================================================================
 */

export interface SerperJobHunterConfig {
  apiKey?: string;
  maxAttempts?: number;
  backoffMs?: number;
}

export class SerperJobHunterClient {
  private apiKey: string;
  private circuitBreaker: CircuitBreaker;
  private maxAttempts: number;
  private backoffMs: number;

  constructor(config: SerperJobHunterConfig = {}) {
    this.apiKey = config.apiKey || process.env.SERPER_API_KEY || '';
    this.circuitBreaker = new CircuitBreaker();
    this.maxAttempts = config.maxAttempts || 3;
    this.backoffMs = config.backoffMs || 1000;
  }

  /**
   * Nó 1: Busca em Lote no Serper com Circuit Breaker e Retries
   */
  public async fetchRawBatch(queries: SerperJobQuery[]): Promise<SerperOrganicItem[]> {
    const validatedQueries = z.array(SerperJobQuerySchema).parse(queries);

    if (!this.apiKey) {
      throw new Error('SERPER_API_KEY não configurada no ambiente ou construtor');
    }

    if (!this.circuitBreaker.canExecute()) {
      throw new Error('Circuit Breaker OPEN: chamadas temporariamente suspensas para proteção');
    }

    let attempt = 0;
    let lastError: Error | null = null;

    while (attempt < this.maxAttempts) {
      attempt++;
      try {
        const response = await fetch('https://google.serper.dev/search', {
          method: 'POST',
          headers: {
            'X-API-KEY': this.apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(validatedQueries)
        });

        if (!response.ok) {
          throw new Error(`Serper API retornou status HTTP ${response.status}: ${await response.text()}`);
        }

        const rawJson = await response.json();
        const parsed = SerperBatchResponseSchema.parse(rawJson);

        this.circuitBreaker.recordSuccess();

        const allItems: SerperOrganicItem[] = [];
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item.organic) allItems.push(...item.organic);
          }
        } else {
          if (parsed.organic) allItems.push(...parsed.organic);
        }

        return allItems;
      } catch (err: any) {
        lastError = err;
        this.circuitBreaker.recordFailure();

        if (attempt < this.maxAttempts) {
          const delay = this.backoffMs * Math.pow(2, attempt - 1);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError || new Error('Falha ao executar busca em lote após múltiplas tentativas');
  }

  /**
   * Nó 2, 3 e 4: Normalização, Deduplicação Determinística e Classificação
   */
  public processOrganicResults(
    rawItems: SerperOrganicItem[],
    queries: SerperJobQuery[] = []
  ): JobHunterState {
    const seenUrls = new Set<string>();
    const seenIds = new Set<string>();
    const qualifiedJobs: CleanJobListing[] = [];
    let discardedCount = 0;

    for (const item of rawItems) {
      // 1. Limpeza de URL
      const cleanUrl = cleanJobUrl(item.link);

      // 2. Filtro de Ruído Não-Tech / Páginas Genéricas
      if (isNonTechDiscard(item.title, cleanUrl)) {
        discardedCount++;
        continue;
      }

      // 3. Deduplicação Determinística por URL Canônica
      if (seenUrls.has(cleanUrl)) {
        continue;
      }
      seenUrls.add(cleanUrl);

      // 4. Extração de Metadados
      const { cleanTitle, company } = extractCompanyAndCleanTitle(item.title);
      const source = detectSource(cleanUrl);
      const { category, isPcd, isRemote, tags } = classifyJob(item.title, item.snippet || '');

      // 5. Geração de ID Determinístico (SHA-256)
      const id = createHash('sha256').update(cleanUrl).digest('hex').substring(0, 12);
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      const job: CleanJobListing = {
        id,
        title: item.title,
        cleanTitle,
        company,
        url: cleanUrl,
        publishedDate: item.date || 'Recente',
        snippet: item.snippet || '',
        source,
        category,
        isPcd,
        isRemote,
        tags
      };

      qualifiedJobs.push(CleanJobListingSchema.parse(job));
    }

    // Ordenação: PCD / Afirmativas primeiro, depois mais recentes
    qualifiedJobs.sort((a, b) => {
      if (a.isPcd && !b.isPcd) return -1;
      if (!a.isPcd && b.isPcd) return 1;
      return 0;
    });

    const state: JobHunterState = {
      queries,
      rawCount: rawItems.length,
      deduplicatedCount: seenUrls.size,
      qualifiedCount: qualifiedJobs.length,
      discardedCount,
      jobs: qualifiedJobs,
      timestamp: new Date().toISOString()
    };

    return JobHunterStateSchema.parse(state);
  }

  /**
   * Execução Ponta-a-Ponta do Grafo
   */
  public async executePipeline(queries: SerperJobQuery[]): Promise<JobHunterState> {
    const rawItems = await this.fetchRawBatch(queries);
    return this.processOrganicResults(rawItems, queries);
  }
}

/**
 * Formatador Markdown Digest para Apresentação ao Usuário
 */
export function renderJobsMarkdownTable(state: JobHunterState): string {
  const lines: string[] = [];

  lines.push(`### 🎯 Painel Consolidado de Oportunidades Filtradas (Últimas 24h)`);
  lines.push(`**Métricas do Grafo:** ${state.rawCount} coletadas | ${state.qualifiedCount} qualificadas | ${state.discardedCount} descartadas (ruído/não-tech)\n`);

  lines.push('| Categoria | Vaga / Cargo | Empresa | Fonte | Modalidade | Link Direto |');
  lines.push('|:---|:---|:---|:---|:---|:---|');

  for (const job of state.jobs) {
    const badges: string[] = [];
    if (job.isPcd) badges.push('♿ **PCD**');
    if (job.isRemote) badges.push('🌐 Remoto');
    const badgeStr = badges.join(' ') || 'Presencial / Híbrido';

    const catBadge = job.category === 'PCD_AFIRMATIVA'
      ? '🟣 Afirmativa PCD'
      : job.category === 'FULLSTACK_NODE_TS'
      ? '🟢 Fullstack TS/Node'
      : job.category === 'FRONTEND_REACT'
      ? '🔵 Frontend React'
      : '⚪ Engenharia / Dados';

    lines.push(
      `| ${catBadge} | **${job.cleanTitle}** | ${job.company} | \`${job.source}\` | ${badgeStr} | [Candidatar-se ↗](${job.url}) |`
    );
  }

  return lines.join('\n');
}
