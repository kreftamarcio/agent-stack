import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { EnvironmentManager } from './env.js';

describe('EnvironmentManager — Centralized Secrets & Config', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    EnvironmentManager.resetInstance();
  });

  it('deve inicializar com valores padrão seguros quando o ambiente estiver limpo', () => {
    process.env.GITLAB_API_URL = 'https://gitlab.com/api/v4';
    process.env.GITLAB_PROJECT_ID = '86161811';
    delete process.env.FIRECRAWL_API_KEYS;
    delete process.env.FIRECRAWL_API_KEY;
    delete process.env.FIRECRAWL_API_KEY_2;
    delete process.env.FIRECRAWL_API_KEY_3;
    delete process.env.FIRECRAWL_API_KEY_PROMPT;

    EnvironmentManager.resetInstance();
    const env = EnvironmentManager.getInstance();

    assert.equal(env.getGitLabConfig().apiUrl, 'https://gitlab.com/api/v4');
    assert.equal(env.getGitLabConfig().projectId, '86161811');
    assert.deepEqual(env.getFirecrawlKeys(), []);
  });

  it('deve agregar e deduplicar chaves de Firecrawl de múltiplas fontes', () => {
    process.env.FIRECRAWL_API_KEYS = 'fc-key1,fc-key2';
    process.env.FIRECRAWL_API_KEY = 'fc-key1';
    process.env.FIRECRAWL_API_KEY_2 = 'fc-key3';
    process.env.FIRECRAWL_API_KEY_PROMPT = 'fc-key4';

    EnvironmentManager.resetInstance();
    const env = EnvironmentManager.getInstance();

    const keys = env.getFirecrawlKeys();
    assert.equal(keys.length, 4);
    assert.ok(keys.includes('fc-key1'));
    assert.ok(keys.includes('fc-key2'));
    assert.ok(keys.includes('fc-key3'));
    assert.ok(keys.includes('fc-key4'));
  });

  it('deve agregar chaves de E2B corretamente', () => {
    process.env.E2B_API_KEYS = 'e2b_test_1,e2b_test_2';
    process.env.E2B_API_KEY_2 = 'e2b_test_3';

    EnvironmentManager.resetInstance();
    const env = EnvironmentManager.getInstance();

    const keys = env.getE2BKeys();
    assert.equal(keys.length, 3);
    assert.ok(keys.includes('e2b_test_1'));
    assert.ok(keys.includes('e2b_test_2'));
    assert.ok(keys.includes('e2b_test_3'));
  });

  it('deve extrair configurações dos serviços corporativos (ClickUp, Cloudflare, Linear)', () => {
    process.env.CLICKUP_API_TOKEN = 'pk_test_token';
    process.env.CLICKUP_CLIENT_ID = 'cid_123';
    process.env.CLICKUP_CLIENT_SECRET = 'csec_456';
    process.env.CLICKUP_TEAM_ID = '90182843468';

    process.env.CLOUDFLARE_ACCOUNT_ID = 'acc_cf_1';
    process.env.CLOUDFLARE_API_TOKEN = 'tok_cf_1';

    process.env.LINEAR_API_KEY = 'lin_api_test';

    EnvironmentManager.resetInstance();
    const env = EnvironmentManager.getInstance();

    const cu = env.getClickUpConfig();
    assert.equal(cu.apiToken, 'pk_test_token');
    assert.equal(cu.clientId, 'cid_123');
    assert.equal(cu.teamId, '90182843468');

    const cf = env.getCloudflareConfig();
    assert.equal(cf.accountId, 'acc_cf_1');
    assert.equal(cf.apiToken, 'tok_cf_1');

    const lin = env.getLinearConfig();
    assert.equal(lin.apiKey, 'lin_api_test');
  });

  it('deve detectar corretamente a execução em runners GitLab CI', () => {
    process.env.GITLAB_CI = 'true';
    EnvironmentManager.resetInstance();
    let env = EnvironmentManager.getInstance();
    assert.equal(env.isGitLabCI(), true);

    process.env.GITLAB_CI = 'false';
    EnvironmentManager.resetInstance();
    env = EnvironmentManager.getInstance();
    assert.equal(env.isGitLabCI(), false);
  });

  it('deve agregar e deduplicar chaves de OpenRouter em pool multi-conta incluindo Free Models, Key 3 e Key 4', () => {
    process.env.OPENROUTER_API_KEYS = 'sk-or-v1-key1,sk-or-v1-key2';
    process.env.OPENROUTER_API_KEY = 'sk-or-v1-key1';
    process.env.OPENROUTER_API_KEY_2 = 'sk-or-v1-key3';
    process.env.OPENROUTER_API_KEY_3 = 'sk-or-v1-key4';
    process.env.OPENROUTER_API_KEY_4 = 'sk-or-v1-key5';
    process.env.OPENROUTER_API_KEY_FREE = 'sk-or-v1-free-key';

    EnvironmentManager.resetInstance();
    const env = EnvironmentManager.getInstance();

    const keys = env.getOpenRouterKeys();
    assert.equal(keys.length, 6);
    assert.ok(keys.includes('sk-or-v1-key1'));
    assert.ok(keys.includes('sk-or-v1-key2'));
    assert.ok(keys.includes('sk-or-v1-key3'));
    assert.ok(keys.includes('sk-or-v1-key4'));
    assert.ok(keys.includes('sk-or-v1-key5'));
    assert.ok(keys.includes('sk-or-v1-free-key'));
    assert.equal(env.getOpenRouterFreeKey(), 'sk-or-v1-key5');
  });

  it('deve agregar e deduplicar chaves de CodeRabbit em pool multi-conta incluindo Agentic', () => {
    process.env.CODERABBIT_API_KEYS = 'cr-key1,cr-key2';
    process.env.CODERABBIT_API_KEY = 'cr-key1';
    process.env.CODERABBIT_API_KEY_2 = 'cr-key3';
    process.env.CODERABBIT_API_KEY_3 = 'cr-key4';
    process.env.CODERABBIT_API_KEY_AGENTIC = 'cr-key5';
    process.env.CODERABBIT_API_KEY_4 = 'cr-key6';
    process.env.CODERABBIT_API_KEY_AGENTIC_2 = 'cr-key7';

    EnvironmentManager.resetInstance();
    const env = EnvironmentManager.getInstance();

    const keys = env.getCodeRabbitKeys();
    assert.equal(keys.length, 7);
    assert.ok(keys.includes('cr-key1'));
    assert.ok(keys.includes('cr-key2'));
    assert.ok(keys.includes('cr-key3'));
    assert.ok(keys.includes('cr-key4'));
    assert.ok(keys.includes('cr-key5'));
    assert.ok(keys.includes('cr-key6'));
    assert.ok(keys.includes('cr-key7'));
    assert.equal(env.getCodeRabbitAgenticKey(), 'cr-key7');

    const agenticKeys = env.getCodeRabbitAgenticKeys();
    assert.equal(agenticKeys.length, 4);
    assert.ok(agenticKeys.includes('cr-key4'));
    assert.ok(agenticKeys.includes('cr-key5'));
    assert.ok(agenticKeys.includes('cr-key6'));
    assert.ok(agenticKeys.includes('cr-key7'));

    const userKeys = env.getCodeRabbitUserKeys();
    assert.equal(userKeys.length, 2);
    assert.ok(userKeys.includes('cr-key1'));
    assert.ok(userKeys.includes('cr-key3'));
  });

  it('deve extrair configurações do OpenClaw e ClawRouter com defaultModel openrouter/free', () => {
    process.env.OPENCLAW_API_KEY = 'clh_test_key_1';
    process.env.CLAWHUB_TOKEN = 'clh_test_token_1';
    process.env.CLAWROUTER_API_KEY = 'clh_test_router_key';

    EnvironmentManager.resetInstance();
    const env = EnvironmentManager.getInstance();

    const oc = env.getOpenClawConfig();
    assert.equal(oc.apiKey, 'clh_test_key_1');
    assert.equal(oc.token, 'clh_test_token_1');
    assert.equal(oc.defaultModel, 'openrouter/free');
  });

  it('deve suportar pool multi-conta Cloudflare (Primary e Free Tier) com isolamento e resolução de tier', () => {
    process.env.CLOUDFLARE_ACCOUNT_ID = 'acc_primary_123';
    process.env.CLOUDFLARE_API_TOKEN = 'cfat_primary_tok';
    process.env.CLOUDFLARE_R2_ACCESS_KEY_ID = 'r2_key_primary';
    process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY = 'r2_sec_primary';

    process.env.CLOUDFLARE_ACCOUNT_ID_FREE = 'acc_free_456';
    process.env.CLOUDFLARE_API_TOKEN_FREE = 'cfat_free_tok';
    process.env.CLOUDFLARE_R2_ACCESS_KEY_ID_FREE = 'r2_key_free';
    process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY_FREE = 'r2_sec_free';

    process.env.CLOUDFLARE_ACCOUNTS = 'acc_primary_123,acc_free_456';

    EnvironmentManager.resetInstance();
    const env = EnvironmentManager.getInstance();

    const primary = env.getCloudflareConfig('primary');
    assert.equal(primary.accountId, 'acc_primary_123');
    assert.equal(primary.apiToken, 'cfat_primary_tok');
    assert.equal(primary.r2AccessKeyId, 'r2_key_primary');
    assert.equal(primary.r2SecretAccessKey, 'r2_sec_primary');

    const freeTier = env.getCloudflareConfig('free');
    assert.equal(freeTier.accountId, 'acc_free_456');
    assert.equal(freeTier.apiToken, 'cfat_free_tok');
    assert.equal(freeTier.r2AccessKeyId, 'r2_key_free');
    assert.equal(freeTier.r2SecretAccessKey, 'r2_sec_free');

    const accounts = env.getCloudflareAccounts();
    assert.equal(accounts.length, 2);
    assert.ok(accounts.includes('acc_primary_123'));
    assert.ok(accounts.includes('acc_free_456'));
  });
});
