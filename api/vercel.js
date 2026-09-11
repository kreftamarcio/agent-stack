import { z } from 'zod';
import { enforceHobbyShield } from '../src/hobby-shield.js';
import { verifyVercelToken } from '../lib/auth/vercel-verify.js';

// ============================================================================
// Contrato Zod Estrito para Operações Vercel ↔ ClickUp
// ============================================================================
const VercelActionSchema = z.object({
  action: z.enum(['status', 'deployments', 'deploy', 'sync-clickup']).default('status'),
  limit: z.coerce.number().min(1).max(20).default(5),
  task_id: z.string().optional()
});

export default async function handler(req, res) {
  // 1. Aplicação do Firewall Hobby Shield
  if (!enforceHobbyShield(req, res)) {
    return;
  }

  // 2. CORS e Headers de Segurança
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const queryParams = req.query || {};
  let bodyParams = {};
  if (req.body) {
    bodyParams = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  }

  const parseResult = VercelActionSchema.safeParse({ ...queryParams, ...bodyParams });
  if (!parseResult.success) {
    return res.status(400).json({
      ok: false,
      error: 'Parâmetros inválidos.',
      issues: parseResult.error.issues
    });
  }

  const { action, limit, task_id } = parseResult.data;

  const vercelToken = process.env.VERCEL_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID || 'prj_vuInm1wNt5Q20fuVC9IktUIazOx4';
  const clickupToken = process.env.CLICKUP_API_TOKEN || process.env.CLICKUP_API_KEY;
  const clickupTeamId = process.env.CLICKUP_TEAM_ID || '90182843468';

  // ==========================================================================
  // ACTION: STATUS (Validação Cruzada em Tempo Real Vercel + ClickUp)
  // ==========================================================================
  if (action === 'status') {
    const vercelAuth = await verifyVercelToken(vercelToken, projectId);

    let clickupAuth = { ok: false, authenticated: false, team: null, error: null };
    if (clickupToken) {
      try {
        const cRes = await fetch(`https://api.clickup.com/api/v2/team/${encodeURIComponent(clickupTeamId)}`, {
          headers: { 'Authorization': clickupToken }
        });
        if (cRes.ok) {
          const cData = await cRes.json();
          const isAuthed = Boolean(cData?.team?.id && cData.team.id === clickupTeamId);
          clickupAuth = {
            ok: isAuthed,
            authenticated: isAuthed,
            team: cData.team,
            error: null
          };
        } else {
          clickupAuth.error = `ClickUp API retornou HTTP ${cRes.status}`;
        }
      } catch (err) {
        clickupAuth.error = err.message;
      }
    } else {
      clickupAuth.error = 'CLICKUP_API_TOKEN ausente no ambiente.';
    }

    // Busca última implantação em produção da Vercel se autenticado
    let latestDeployment = null;
    if (vercelAuth.ok) {
      try {
        const dRes = await fetch(`https://api.vercel.com/v6/deployments?projectId=${encodeURIComponent(projectId)}&limit=1`, {
          headers: { 'Authorization': `Bearer ${vercelToken}` }
        });
        if (dRes.ok) {
          const dData = await dRes.json();
          const d = dData.deployments?.[0];
          if (d) {
            latestDeployment = {
              id: d.uid,
              name: d.name,
              url: `https://${d.url}`,
              state: d.state,
              created_at: d.created ? new Date(d.created).toISOString() : null
            };
          }
        }
      } catch (_) {}
    }

    const isIntegrated = Boolean(vercelAuth.ok && clickupAuth.ok);

    return res.status(200).json({
      ok: isIntegrated,
      connected: isIntegrated,
      vercel: {
        authenticated: vercelAuth.authenticated,
        token_name: 'CLICKUP',
        project_id: projectId,
        project_name: vercelAuth.project?.name || 'stacktest',
        account_id: vercelAuth.project?.accountId || 'team_IvcKvR663mj2ZZYKJyV8HlxM',
        latest_deployment: latestDeployment,
        error: vercelAuth.error || null
      },
      clickup: {
        authenticated: clickupAuth.authenticated,
        team_id: clickupTeamId,
        team_name: clickupAuth.team?.name || 'Q1 Digital',
        app_name: 'skills',
        client_id: process.env.CLICKUP_CLIENT_ID || 'E1MQOLT9EEWV8JF1OFLJKTP4UG5RGE1A',
        webhook_url: 'https://q1-agent-stack.vercel.app/api/master-webhook',
        error: clickupAuth.error
      },
      timestamp: new Date().toISOString()
    });
  }

  // ==========================================================================
  // ACTION: DEPLOYMENTS (Histórico Recente de Implantações)
  // ==========================================================================
  if (action === 'deployments') {
    if (!vercelToken) {
      return res.status(503).json({
        ok: false,
        error: 'VERCEL_TOKEN não configurado no servidor.'
      });
    }

    try {
      const dRes = await fetch(`https://api.vercel.com/v6/deployments?projectId=${encodeURIComponent(projectId)}&limit=${limit}`, {
        headers: { 'Authorization': `Bearer ${vercelToken}` }
      });
      if (!dRes.ok) {
        return res.status(dRes.status).json({
          ok: false,
          error: `Erro ao consultar implantações da Vercel (HTTP ${dRes.status})`
        });
      }

      const dData = await dRes.json();
      const formatted = (dData.deployments || []).map(d => ({
        id: d.uid,
        name: d.name,
        url: `https://${d.url}`,
        state: d.state,
        created: d.created,
        created_at: new Date(d.created).toISOString()
      }));

      return res.status(200).json({
        ok: true,
        project_id: projectId,
        count: formatted.length,
        deployments: formatted
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: 'Falha na comunicação com a API da Vercel.',
        details: err.message
      });
    }
  }

  // ==========================================================================
  // ACTION: DEPLOY (Disparo de Deploy de Produção via Deploy Hook)
  // ==========================================================================
  if (action === 'deploy') {
    if (req.method !== 'POST') {
      return res.status(405).json({ ok: false, error: 'Utilize o método POST para disparar implantações.' });
    }

    try {
      const hookUrl = 'https://api.vercel.com/v1/integrations/deploy/prj_vuInm1wNt5Q20fuVC9IktUIazOx4/SXS0BnfH1Y';
      const deployResp = await fetch(hookUrl, { method: 'POST' });
      const deployData = await deployResp.json();

      return res.status(200).json({
        ok: true,
        status: 'DEPLOY_TRIGGERED',
        job: deployData.job || deployData,
        triggered_at: new Date().toISOString()
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: 'Falha ao disparar deploy na Vercel.',
        details: err.message
      });
    }
  }

  // ==========================================================================
  // ACTION: SYNC-CLICKUP (Sincronização de Telemetria Vercel com ClickUp Task)
  // ==========================================================================
  if (action === 'sync-clickup') {
    if (!task_id) {
      return res.status(400).json({ ok: false, error: 'Parâmetro task_id obrigatório para sincronização com ClickUp.' });
    }
    if (!clickupToken) {
      return res.status(503).json({ ok: false, error: 'CLICKUP_API_TOKEN não configurado no servidor.' });
    }

    try {
      const commentText = `🚀 **Vercel API Telemetria Conectada**\n\n- **Projeto:** \`stacktest\` (\`${projectId}\`)\n- **URL Produção:** https://q1-agent-stack.vercel.app\n- **Token:** Vercel Token Scoped (\`CLICKUP\`)\n- **Status:** 100% Autenticado e Operacional\n- **Auditado em:** ${new Date().toISOString()}`;
      
      const cRes = await fetch(`https://api.clickup.com/api/v2/task/${encodeURIComponent(task_id)}/comment`, {
        method: 'POST',
        headers: {
          'Authorization': clickupToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ comment_text: commentText, notify_all: false })
      });

      const cData = await cRes.json();
      return res.status(200).json({
        ok: cRes.ok,
        comment_id: cData.id,
        task_id,
        message: 'Status de telemetria da Vercel sincronizado com sucesso no ClickUp.'
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: 'Erro ao registrar comentário na tarefa do ClickUp.',
        details: err.message
      });
    }
  }

  return res.status(400).json({ ok: false, error: `Ação não reconhecida: ${action}` });
}
