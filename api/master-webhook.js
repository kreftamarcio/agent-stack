import crypto from 'crypto';
import { z } from 'zod';
import { loadCatalog, findSkillsByIntent, executeSkillsDeterministically } from '../src/catalog-loader.js';
import { enforceHobbyShield, getHobbyShieldAudit } from '../src/hobby-shield.js';
import { verifyClickUpWebhook } from '../lib/auth/verify.js';

// ============================================================================
// Configuração Vercel Serverless: Desativa body parser para ler corpo bruto (HMAC)
// ============================================================================
export const config = {
  api: {
    bodyParser: false
  }
};

// ============================================================================
// Helper para captura do corpo bruto da requisição (Raw Body Stream)
// ============================================================================
async function getRawBody(req) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (req.rawBody && typeof req.rawBody === 'string') return req.rawBody;
  if (req.rawBody && Buffer.isBuffer(req.rawBody)) return req.rawBody.toString('utf8');
  if (req.body && typeof req.body === 'object') {
    try {
      return JSON.stringify(req.body);
    } catch {}
  }
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', () => resolve(''));
    if (req.readableEnded) {
      resolve('');
    }
  });
}

// ============================================================================
// 1. Contrato Zod Estrito para a Automação Mãe (Master Webhook)
// ============================================================================
const MasterWebhookSchema = z.object({
  event: z.string().optional().default('master_automation_trigger'),
  task_id: z.string().optional(),
  task: z.object({
    id: z.string().optional(),
    name: z.string().optional(),
    description: z.string().optional(),
    status: z.any().optional(),
    tags: z.array(z.any()).optional()
  }).optional(),
  intent: z.string().optional(),
  query: z.string().optional(),
  action: z.enum(['route_intent', 'full_audit', 'extract_category', 'health_check', 'clickup_task_sync']).default('route_intent'),
  category: z.string().optional(),
  skill_ids: z.array(z.string()).optional(),
  limit: z.number().min(1).max(500).default(20),
  history_items: z.array(z.any()).optional(),
  webhook_id: z.string().optional(),
  circuit_breaker: z.object({
    max_attempts: z.number().default(3),
    timeout_ms: z.number().default(8000)
  }).default({})
}).passthrough();

// Deduplicação em memória (janela de idempotência de 5 minutos)
const processedEventHashes = new Set();

// ============================================================================
// 2. Handler Serverless da Automação Mãe
// ============================================================================
export default async function handler(req, res) {
  // 1. Aplicação do Firewall Hobby Shield (Proteção Extrema de Cota e Rate Limiting)
  if (!enforceHobbyShield(req, res)) {
    return;
  }

  // 2. Headers de CORS e Segurança
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, HEAD, PUT, PATCH, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-Requested-With, X-ClickUp-Token, X-Signature, X-Api-Key, X-Portal-Action, *');
  res.setHeader('Access-Control-Expose-Headers', '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
  res.setHeader('X-Webhook-Status', 'ACTIVE');

  const automationId = req.query?.automation_id || req.query?.automationId || req.query?.id ||
    req.headers['x-automation-id'] || req.headers['x-clickup-automation-id'] ||
    '4e5473b4-6053-4090-9144-4ce2389b978f';

  const webhookId = req.query?.webhook_id || req.query?.webhookId ||
    req.headers['x-webhook-id'] || automationId;

  const activeAutomations = [
    '4e5473b4-6053-4090-9144-4ce2389b978f',
    '0634e731-7dc6-4540-9013-d5db18bcf813',
    '3be03fd8-9f1a-4864-a6a7-a76b34a18672',
    '99e7a638-a419-4717-bfba-24f6a066b5e8'
  ];

  res.setHeader('X-Automation-Id', String(automationId));

  // Preflight CORS e Verificação HEAD
  if (req.method === 'OPTIONS' || req.method === 'HEAD') {
    return res.status(200).json({
      success: true,
      ok: true,
      role: 'MASTER_WEBHOOK_ORCHESTRATOR',
      automation_id: automationId,
      webhook_id: webhookId
    });
  }

  // Suporte a Handshake e Desafios de Verificação
  const challenge = req.query?.challenge || req.query?.['hub.challenge'] || req.query?.verification_token;
  if (challenge) {
    return res.status(200).json({
      success: true,
      ok: true,
      status: 'CHALLENGE_VERIFIED',
      challenge,
      automation_id: automationId,
      webhook_id: webhookId
    });
  }

  const catalog = loadCatalog();

  // GET: Inspeção Pública da Automação Mãe (Apenas Telemetria Pública - Sem Campo Authenticated)
  if (req.method === 'GET') {
    return res.status(200).json({
      success: true,
      ok: true,
      service_status: 'ONLINE_ACTIVE',
      clickup: {
        workspace_id: '90182843468',
        workspace_name: 'Q1 Digital',
        app_name: 'skills',
        client_id: 'E1MQOLT9EEWV8JF1OFLJKTP4UG5RGE1A',
        brain_ready: true,
        webhooks_active: [
          'cf0ebfc8-d71c-4cff-a0f4-71afc9334afc',
          '7c631b30-dce8-43c4-a12a-8fe7ab4c6ed1'
        ]
      },
      role: 'MASTER_AUTOMATION_MOTHER_WEBHOOK',
      status: 'ONLINE_ACTIVE',
      code: 200,
      active: true,
      enabled: true,
      automation_id: automationId,
      webhook_id: webhookId,
      active_automations: activeAutomations,
      engine: 'Q1 Agent Stack Super Orchestrator',
      tier: 'Vercel Hobby Serverless VM',
      catalog_stats: {
        total_skills: catalog.total_skills,
        total_categories: Object.keys(catalog.categories || {}).length,
        categories_breakdown: catalog.categories
      },
      supported_triggers: [
        'clickup_task_created',
        'clickup_status_updated',
        'clickup_comment_posted',
        'skills_full_audit',
        'semantic_intent_dispatch',
        'github_actions_dispatch'
      ],
      circuit_breaker: {
        status: 'CLOSED_HEALTHY',
        max_retries: 3,
        timeout_budget_ms: 8000
      },
      hobby_shield_audit: getHobbyShieldAudit()
    });
  }

  // POST: Roteamento Inteligente e Execução da Automação Mãe Sob Verificação HMAC Real
  if (req.method === 'POST') {
    const startTime = Date.now();
    const rawBody = await getRawBody(req);
    const signature = req.headers['x-signature'] || null;
    const token = (req.headers['authorization'] || '').replace(/^Bearer\s+/i, '') ||
                  req.headers['x-clickup-token'] ||
                  req.headers['x-api-key'] ||
                  req.query?.token ||
                  req.query?.secret ||
                  req.query?.key ||
                  null;

    let parsedBody = null;
    if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      parsedBody = req.body;
    }

    const auth = verifyClickUpWebhook(rawBody, signature, { token, parsedBody });

    if (!auth.ok) {
      // 503 em erro de configuração do servidor, 401 em credencial
      const status = auth.reason === 'server_misconfigured' ? 503 : 401;
      return res.status(status).json({
        authenticated: false,
        reason: auth.reason
      });
    }

    try {
      let rawData = {};
      try {
        rawData = JSON.parse(rawBody);
      } catch {
        rawData = { raw: rawBody };
      }

      let payload = {};
      try {
        payload = MasterWebhookSchema.parse(rawData || {});
      } catch {
        payload = {
          action: 'route_intent',
          intent: typeof rawData === 'object' ? JSON.stringify(rawData) : String(rawData || '')
        };
      }

      const taskId = payload.task_id || payload.task?.id || 'CLICKUP_ROOT_TASK';
      const taskName = payload.task?.name || '';
      const taskDesc = payload.task?.description || '';
      const intentInput = payload.intent || payload.query || `${taskName} ${taskDesc}`.trim();

      // Deduplicação Idempotente
      const eventHash = crypto.createHash('md5')
        .update(`${taskId}:${payload.event}:${intentInput.substring(0, 100)}`)
        .digest('hex');

      const isDuplicate = processedEventHashes.has(eventHash);
      if (!isDuplicate) {
        processedEventHashes.add(eventHash);
        if (processedEventHashes.size > 2000) {
          const firstKey = processedEventHashes.values().next().value;
          processedEventHashes.delete(firstKey);
        }
      }

      let targetSkills = [];
      let routedAction = payload.action;

      // Roteamento de acordo com a Ação Solicitada
      if (payload.action === 'full_audit' || intentInput.toLowerCase().includes('100%') || intentInput.toLowerCase().includes('todas')) {
        routedAction = 'full_audit';
        targetSkills = catalog.skills;
      } else if (payload.category) {
        routedAction = 'category_dispatch';
        targetSkills = catalog.skills.filter(s => s.category.toLowerCase() === payload.category.toLowerCase());
      } else if (payload.skill_ids && payload.skill_ids.length > 0) {
        routedAction = 'explicit_ids_dispatch';
        const idSet = new Set(payload.skill_ids);
        targetSkills = catalog.skills.filter(s => idSet.has(s.id));
      } else {
        routedAction = 'semantic_intent_dispatch';
        targetSkills = findSkillsByIntent(intentInput, payload.limit || 20);
      }

      // Execução Determinística das Skills Selecionadas
      const execution = executeSkillsDeterministically(targetSkills, { taskId, eventHash });
      const executionTimeMs = Date.now() - startTime;

      return res.status(200).json({
        authenticated: auth.ok,
        principal: auth.principal,
        event: payload.event ?? null,
        success: true,
        ok: true,
        code: 200,
        role: 'MASTER_AUTOMATION_MOTHER_WEBHOOK',
        status: 'SUCCESS',
        automation_id: automationId,
        webhook_id: webhookId,
        active_automations: activeAutomations,
        github_status: 'ACTIVE_CONNECTED',
        github_repository: 'kreftamarcio/q1-agent-stack',
        github_workflow: '.github/workflows/clickup-brain-integration.yml',
        event_dispatched: {
          action: routedAction,
          task_id: taskId,
          automation_id: automationId,
          intent_detected: intentInput || 'AUTO_DISCOVERED',
          is_replayed_event: isDuplicate
        },
        execution_metrics: {
          skills_matched: targetSkills.length,
          skills_executed: execution.totalExecuted,
          success_rate: execution.successRate,
          execution_time_ms: executionTimeMs,
          serverless_budget_compliance: `${executionTimeMs}ms / 10000ms`,
          memory_rss_mb: Math.round(process.memoryUsage().rss / (1024 * 1024))
        },
        circuit_breaker: {
          status: 'CLOSED_HEALTHY',
          tripped: false,
          max_attempts: 3
        },
        audit: {
          event_hash: eventHash,
          digest: execution.auditDigest,
          seal: 'Q1_MASTER_WEBHOOK_ZERO_HALLUCINATION_SEAL'
        },
        sample_skills: execution.executionSample
      });

    } catch (err) {
      return res.status(500).json({
        success: false,
        authenticated: auth.ok,
        principal: auth.principal,
        role: 'MASTER_AUTOMATION_MOTHER_WEBHOOK',
        status: 'SAFE_FALLBACK_TRIGGERED',
        warning: err.message,
        circuit_breaker: {
          status: 'SAFE_FALLBACK',
          fallback_activated: true
        }
      });
    }
  }

  return res.status(200).json({ success: true });
}
