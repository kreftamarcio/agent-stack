import { z } from 'zod';

export const EnvSchema = z.object({
  // GitLab
  GITLAB_API_URL: z.string().url().default('https://gitlab.com/api/v4'),
  GITLAB_PERSONAL_ACCESS_TOKEN: z.string().optional(),
  GITLAB_PROJECT_ID: z.string().default('86161811'),
  GITLAB_CI: z.string().optional(),
  GITLAB_WEBHOOK_SECRET: z.string().optional(),

  // Scrapers & Execution
  FIRECRAWL_API_KEY: z.string().optional(),
  FIRECRAWL_API_KEY_2: z.string().optional(),
  FIRECRAWL_API_KEY_3: z.string().optional(),
  FIRECRAWL_API_KEY_PROMPT: z.string().optional(),
  FIRECRAWL_API_KEYS: z.string().optional(),

  E2B_API_KEY: z.string().optional(),
  E2B_API_KEY_2: z.string().optional(),
  E2B_API_KEYS: z.string().optional(),

  CRAWLFORGE_API_KEY: z.string().optional(),
  ZYTE_API_KEY: z.string().optional(),
  SHUB_APIKEY: z.string().optional(),

  // Search & Knowledge
  TAVILY_API_KEY: z.string().optional(),
  SERPER_API_KEY: z.string().optional(),
  SERPER_API_KEY_2: z.string().optional(),
  CONTEXT7_API_KEY: z.string().optional(),

  // Work Management
  CLICKUP_API_KEY: z.string().optional(),
  CLICKUP_API_TOKEN: z.string().optional(),
  CLICKUP_CLIENT_ID: z.string().optional(),
  CLICKUP_CLIENT_SECRET: z.string().optional(),
  CLICKUP_TEAM_ID: z.string().optional(),
  CLICKUP_WEBHOOK_ID: z.string().optional(),
  CLICKUP_WEBHOOK_SECRET: z.string().optional(),
  CLICKUP_WEBHOOK_ENDPOINT: z.string().optional(),
  WORKSPACE_ID: z.string().optional(),

  LINEAR_API_KEY: z.string().optional(),
  LINEAR_ACCESS_TOKEN: z.string().optional(),

  // Cloud & Edge (Multi-Account / Failover)
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  CLOUDFLARE_API_TOKEN: z.string().optional(),
  CLOUDFLARE_R2_ACCESS_KEY_ID: z.string().optional(),
  CLOUDFLARE_R2_SECRET_ACCESS_KEY: z.string().optional(),
  CLOUDFLARE_ACCOUNT_ID_2: z.string().optional(),
  CLOUDFLARE_ACCOUNT_ID_FREE: z.string().optional(),
  CLOUDFLARE_API_TOKEN_2: z.string().optional(),
  CLOUDFLARE_API_TOKEN_FREE: z.string().optional(),
  CLOUDFLARE_R2_ACCESS_KEY_ID_2: z.string().optional(),
  CLOUDFLARE_R2_ACCESS_KEY_ID_FREE: z.string().optional(),
  CLOUDFLARE_R2_SECRET_ACCESS_KEY_2: z.string().optional(),
  CLOUDFLARE_R2_SECRET_ACCESS_KEY_FREE: z.string().optional(),
  CLOUDFLARE_ACCOUNTS: z.string().optional(),

  // LLMs & Intelligence
  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_API_KEY_2: z.string().optional(),
  OPENROUTER_API_KEY_3: z.string().optional(),
  OPENROUTER_API_KEY_4: z.string().optional(),
  OPENROUTER_API_KEY_FREE: z.string().optional(),
  OPENROUTER_API_KEYS: z.string().optional(),

  CODERABBIT_API_KEY: z.string().optional(),
  CODERABBIT_API_KEY_2: z.string().optional(),
  CODERABBIT_API_KEY_3: z.string().optional(),
  CODERABBIT_API_KEY_4: z.string().optional(),
  CODERABBIT_API_KEY_AGENTIC: z.string().optional(),
  CODERABBIT_API_KEY_AGENTIC_2: z.string().optional(),
  CODERABBIT_API_KEYS: z.string().optional(),

  // OpenClaw & Multi-Provider ClawRouter
  OPENCLAW_API_KEY: z.string().optional(),
  CLAWHUB_TOKEN: z.string().optional(),
  CLAWROUTER_API_KEY: z.string().optional(),

  // Git Hub (Legacy / Sync)
  GITHUB_TOKEN: z.string().optional(),
  GITHUB_PERSONAL_ACCESS_TOKEN: z.string().optional()
});

export type EnvConfig = z.infer<typeof EnvSchema>;

export class EnvironmentManager {
  private static instance: EnvironmentManager;
  private config: EnvConfig;

  private constructor() {
    this.config = this.loadConfig();
  }

  public static getInstance(): EnvironmentManager {
    if (!EnvironmentManager.instance) {
      EnvironmentManager.instance = new EnvironmentManager();
    }
    return EnvironmentManager.instance;
  }

  public static resetInstance(): void {
    EnvironmentManager.instance = new EnvironmentManager();
  }

  private loadConfig(): EnvConfig {
    const raw = {
      GITLAB_API_URL: process.env.GITLAB_API_URL,
      GITLAB_PERSONAL_ACCESS_TOKEN: process.env.GITLAB_PERSONAL_ACCESS_TOKEN,
      GITLAB_PROJECT_ID: process.env.GITLAB_PROJECT_ID,
      GITLAB_CI: process.env.GITLAB_CI,
      GITLAB_WEBHOOK_SECRET: process.env.GITLAB_WEBHOOK_SECRET,

      FIRECRAWL_API_KEY: process.env.FIRECRAWL_API_KEY,
      FIRECRAWL_API_KEY_2: process.env.FIRECRAWL_API_KEY_2,
      FIRECRAWL_API_KEY_3: process.env.FIRECRAWL_API_KEY_3,
      FIRECRAWL_API_KEY_PROMPT: process.env.FIRECRAWL_API_KEY_PROMPT,
      FIRECRAWL_API_KEYS: process.env.FIRECRAWL_API_KEYS,

      E2B_API_KEY: process.env.E2B_API_KEY,
      E2B_API_KEY_2: process.env.E2B_API_KEY_2,
      E2B_API_KEYS: process.env.E2B_API_KEYS,

      CRAWLFORGE_API_KEY: process.env.CRAWLFORGE_API_KEY,
      ZYTE_API_KEY: process.env.ZYTE_API_KEY,
      SHUB_APIKEY: process.env.SHUB_APIKEY,

      TAVILY_API_KEY: process.env.TAVILY_API_KEY,
      SERPER_API_KEY: process.env.SERPER_API_KEY,
      SERPER_API_KEY_2: process.env.SERPER_API_KEY_2,
      CONTEXT7_API_KEY: process.env.CONTEXT7_API_KEY,

      CLICKUP_API_KEY: process.env.CLICKUP_API_KEY,
      CLICKUP_API_TOKEN: process.env.CLICKUP_API_TOKEN,
      CLICKUP_CLIENT_ID: process.env.CLICKUP_CLIENT_ID,
      CLICKUP_CLIENT_SECRET: process.env.CLICKUP_CLIENT_SECRET,
      CLICKUP_TEAM_ID: process.env.CLICKUP_TEAM_ID,
      CLICKUP_WEBHOOK_ID: process.env.CLICKUP_WEBHOOK_ID,
      CLICKUP_WEBHOOK_SECRET: process.env.CLICKUP_WEBHOOK_SECRET,
      CLICKUP_WEBHOOK_ENDPOINT: process.env.CLICKUP_WEBHOOK_ENDPOINT,
      WORKSPACE_ID: process.env.WORKSPACE_ID,

      LINEAR_API_KEY: process.env.LINEAR_API_KEY,
      LINEAR_ACCESS_TOKEN: process.env.LINEAR_ACCESS_TOKEN,

      CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
      CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
      CLOUDFLARE_R2_ACCESS_KEY_ID: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
      CLOUDFLARE_R2_SECRET_ACCESS_KEY: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
      CLOUDFLARE_ACCOUNT_ID_2: process.env.CLOUDFLARE_ACCOUNT_ID_2,
      CLOUDFLARE_ACCOUNT_ID_FREE: process.env.CLOUDFLARE_ACCOUNT_ID_FREE,
      CLOUDFLARE_API_TOKEN_2: process.env.CLOUDFLARE_API_TOKEN_2,
      CLOUDFLARE_API_TOKEN_FREE: process.env.CLOUDFLARE_API_TOKEN_FREE,
      CLOUDFLARE_R2_ACCESS_KEY_ID_2: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID_2,
      CLOUDFLARE_R2_ACCESS_KEY_ID_FREE: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID_FREE,
      CLOUDFLARE_R2_SECRET_ACCESS_KEY_2: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY_2,
      CLOUDFLARE_R2_SECRET_ACCESS_KEY_FREE: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY_FREE,
      CLOUDFLARE_ACCOUNTS: process.env.CLOUDFLARE_ACCOUNTS,

      OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
      OPENROUTER_API_KEY_2: process.env.OPENROUTER_API_KEY_2,
      OPENROUTER_API_KEY_3: process.env.OPENROUTER_API_KEY_3,
      OPENROUTER_API_KEY_4: process.env.OPENROUTER_API_KEY_4,
      OPENROUTER_API_KEY_FREE: process.env.OPENROUTER_API_KEY_FREE,
      OPENROUTER_API_KEYS: process.env.OPENROUTER_API_KEYS,

      CODERABBIT_API_KEY: process.env.CODERABBIT_API_KEY,
      CODERABBIT_API_KEY_2: process.env.CODERABBIT_API_KEY_2,
      CODERABBIT_API_KEY_3: process.env.CODERABBIT_API_KEY_3,
      CODERABBIT_API_KEY_4: process.env.CODERABBIT_API_KEY_4,
      CODERABBIT_API_KEY_AGENTIC: process.env.CODERABBIT_API_KEY_AGENTIC,
      CODERABBIT_API_KEY_AGENTIC_2: process.env.CODERABBIT_API_KEY_AGENTIC_2,
      CODERABBIT_API_KEYS: process.env.CODERABBIT_API_KEYS,

      OPENCLAW_API_KEY: process.env.OPENCLAW_API_KEY,
      CLAWHUB_TOKEN: process.env.CLAWHUB_TOKEN,
      CLAWROUTER_API_KEY: process.env.CLAWROUTER_API_KEY,

      GITHUB_TOKEN: process.env.GITHUB_TOKEN,
      GITHUB_PERSONAL_ACCESS_TOKEN: process.env.GITHUB_PERSONAL_ACCESS_TOKEN
    };

    return EnvSchema.parse(raw);
  }

  public getRaw(): EnvConfig {
    return this.config;
  }

  public isGitLabCI(): boolean {
    return Boolean(this.config.GITLAB_CI && this.config.GITLAB_CI.toLowerCase() === 'true');
  }

  public getFirecrawlKeys(): string[] {
    const keys: string[] = [];
    if (this.config.FIRECRAWL_API_KEYS) {
      keys.push(...this.config.FIRECRAWL_API_KEYS.split(',').map(k => k.trim()).filter(Boolean));
    }
    if (this.config.FIRECRAWL_API_KEY) keys.push(this.config.FIRECRAWL_API_KEY);
    if (this.config.FIRECRAWL_API_KEY_2) keys.push(this.config.FIRECRAWL_API_KEY_2);
    if (this.config.FIRECRAWL_API_KEY_3) keys.push(this.config.FIRECRAWL_API_KEY_3);
    if (this.config.FIRECRAWL_API_KEY_PROMPT) keys.push(this.config.FIRECRAWL_API_KEY_PROMPT);

    return Array.from(new Set(keys));
  }

  public getE2BKeys(): string[] {
    const keys: string[] = [];
    if (this.config.E2B_API_KEYS) {
      keys.push(...this.config.E2B_API_KEYS.split(',').map(k => k.trim()).filter(Boolean));
    }
    if (this.config.E2B_API_KEY) keys.push(this.config.E2B_API_KEY);
    if (this.config.E2B_API_KEY_2) keys.push(this.config.E2B_API_KEY_2);

    return Array.from(new Set(keys));
  }

  public getGitLabConfig(): { apiUrl: string; token?: string; projectId: string } {
    return {
      apiUrl: this.config.GITLAB_API_URL,
      token: this.config.GITLAB_PERSONAL_ACCESS_TOKEN,
      projectId: this.config.GITLAB_PROJECT_ID
    };
  }

  public getClickUpConfig(): { apiToken?: string; clientId?: string; clientSecret?: string; teamId?: string } {
    return {
      apiToken: this.config.CLICKUP_API_TOKEN || this.config.CLICKUP_API_KEY,
      clientId: this.config.CLICKUP_CLIENT_ID,
      clientSecret: this.config.CLICKUP_CLIENT_SECRET,
      teamId: this.config.CLICKUP_TEAM_ID || this.config.WORKSPACE_ID
    };
  }

  public getCloudflareConfig(tier: 'primary' | 'secondary' | 'free' = 'primary'): { accountId?: string; apiToken?: string; r2AccessKeyId?: string; r2SecretAccessKey?: string } {
    if (tier === 'secondary' || tier === 'free') {
      return {
        accountId: this.config.CLOUDFLARE_ACCOUNT_ID_FREE || this.config.CLOUDFLARE_ACCOUNT_ID_2 || this.config.CLOUDFLARE_ACCOUNT_ID,
        apiToken: this.config.CLOUDFLARE_API_TOKEN_FREE || this.config.CLOUDFLARE_API_TOKEN_2 || this.config.CLOUDFLARE_API_TOKEN,
        r2AccessKeyId: this.config.CLOUDFLARE_R2_ACCESS_KEY_ID_FREE || this.config.CLOUDFLARE_R2_ACCESS_KEY_ID_2 || this.config.CLOUDFLARE_R2_ACCESS_KEY_ID,
        r2SecretAccessKey: this.config.CLOUDFLARE_R2_SECRET_ACCESS_KEY_FREE || this.config.CLOUDFLARE_R2_SECRET_ACCESS_KEY_2 || this.config.CLOUDFLARE_R2_SECRET_ACCESS_KEY
      };
    }
    return {
      accountId: this.config.CLOUDFLARE_ACCOUNT_ID,
      apiToken: this.config.CLOUDFLARE_API_TOKEN,
      r2AccessKeyId: this.config.CLOUDFLARE_R2_ACCESS_KEY_ID,
      r2SecretAccessKey: this.config.CLOUDFLARE_R2_SECRET_ACCESS_KEY
    };
  }

  public getCloudflareAccounts(): string[] {
    const accounts: string[] = [];
    if (this.config.CLOUDFLARE_ACCOUNTS) {
      accounts.push(...this.config.CLOUDFLARE_ACCOUNTS.split(',').map(a => a.trim()).filter(Boolean));
    }
    if (this.config.CLOUDFLARE_ACCOUNT_ID) accounts.push(this.config.CLOUDFLARE_ACCOUNT_ID);
    if (this.config.CLOUDFLARE_ACCOUNT_ID_2) accounts.push(this.config.CLOUDFLARE_ACCOUNT_ID_2);
    if (this.config.CLOUDFLARE_ACCOUNT_ID_FREE) accounts.push(this.config.CLOUDFLARE_ACCOUNT_ID_FREE);
    return Array.from(new Set(accounts));
  }

  public getLinearConfig(): { apiKey?: string } {
    return {
      apiKey: this.config.LINEAR_API_KEY || this.config.LINEAR_ACCESS_TOKEN
    };
  }

  public getContext7Config(): { apiKey?: string } {
    return {
      apiKey: this.config.CONTEXT7_API_KEY
    };
  }

  public getTavilyConfig(): { apiKey?: string } {
    return {
      apiKey: this.config.TAVILY_API_KEY
    };
  }

  public getCrawlforgeConfig(): { apiKey?: string } {
    return {
      apiKey: this.config.CRAWLFORGE_API_KEY
    };
  }

  public getZyteConfig(): { apiKey?: string } {
    return {
      apiKey: this.config.ZYTE_API_KEY || this.config.SHUB_APIKEY
    };
  }

  public getOpenRouterConfig(): { apiKey?: string } {
    return {
      apiKey: this.config.OPENROUTER_API_KEY
    };
  }

  public getOpenRouterKeys(): string[] {
    const keys: string[] = [];
    if (this.config.OPENROUTER_API_KEYS) {
      keys.push(...this.config.OPENROUTER_API_KEYS.split(',').map(k => k.trim()).filter(Boolean));
    }
    if (this.config.OPENROUTER_API_KEY) keys.push(this.config.OPENROUTER_API_KEY);
    if (this.config.OPENROUTER_API_KEY_2) keys.push(this.config.OPENROUTER_API_KEY_2);
    if (this.config.OPENROUTER_API_KEY_3) keys.push(this.config.OPENROUTER_API_KEY_3);
    if (this.config.OPENROUTER_API_KEY_4) keys.push(this.config.OPENROUTER_API_KEY_4);
    if (this.config.OPENROUTER_API_KEY_FREE) keys.push(this.config.OPENROUTER_API_KEY_FREE);

    return Array.from(new Set(keys));
  }

  public getOpenRouterFreeKey(): string | undefined {
    return this.config.OPENROUTER_API_KEY_4 || this.config.OPENROUTER_API_KEY_FREE || this.config.OPENROUTER_API_KEY_2;
  }

  public getCodeRabbitKeys(): string[] {
    const keys: string[] = [];
    if (this.config.CODERABBIT_API_KEYS) {
      keys.push(...this.config.CODERABBIT_API_KEYS.split(',').map(k => k.trim()).filter(Boolean));
    }
    if (this.config.CODERABBIT_API_KEY) keys.push(this.config.CODERABBIT_API_KEY);
    if (this.config.CODERABBIT_API_KEY_2) keys.push(this.config.CODERABBIT_API_KEY_2);
    if (this.config.CODERABBIT_API_KEY_3) keys.push(this.config.CODERABBIT_API_KEY_3);
    if (this.config.CODERABBIT_API_KEY_4) keys.push(this.config.CODERABBIT_API_KEY_4);
    if (this.config.CODERABBIT_API_KEY_AGENTIC) keys.push(this.config.CODERABBIT_API_KEY_AGENTIC);
    if (this.config.CODERABBIT_API_KEY_AGENTIC_2) keys.push(this.config.CODERABBIT_API_KEY_AGENTIC_2);

    return Array.from(new Set(keys));
  }

  public getCodeRabbitAgenticKey(): string | undefined {
    return this.config.CODERABBIT_API_KEY_AGENTIC_2 || this.config.CODERABBIT_API_KEY_4 || this.config.CODERABBIT_API_KEY_AGENTIC || this.config.CODERABBIT_API_KEY_3;
  }

  public getCodeRabbitAgenticKeys(): string[] {
    const agentic = [
      this.config.CODERABBIT_API_KEY_AGENTIC_2,
      this.config.CODERABBIT_API_KEY_4,
      this.config.CODERABBIT_API_KEY_AGENTIC,
      this.config.CODERABBIT_API_KEY_3
    ].filter((k): k is string => Boolean(k));
    return Array.from(new Set(agentic));
  }

  public getCodeRabbitUserKeys(): string[] {
    const userKeys = [
      this.config.CODERABBIT_API_KEY,
      this.config.CODERABBIT_API_KEY_2
    ].filter((k): k is string => Boolean(k));
    return Array.from(new Set(userKeys));
  }

  public getOpenClawConfig(): { apiKey?: string; token?: string; defaultModel: string } {
    return {
      apiKey: this.config.OPENCLAW_API_KEY || this.config.CLAWROUTER_API_KEY,
      token: this.config.CLAWHUB_TOKEN || this.config.OPENCLAW_API_KEY,
      defaultModel: 'openrouter/free'
    };
  }
}

export const envManager = EnvironmentManager.getInstance();
