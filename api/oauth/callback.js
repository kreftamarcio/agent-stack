export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const clientId = process.env.CLICKUP_CLIENT_ID || 'E1MQOLT9EEWV8JF1OFLJKTP4UG5RGE1A';
  const clientSecret = process.env.CLICKUP_CLIENT_SECRET;
  const apiToken = process.env.CLICKUP_API_KEY || process.env.CLICKUP_API_TOKEN;
  const redirectUri = process.env.CLICKUP_REDIRECT_URI || 'https://q1-agent-stack.vercel.app/api/oauth/callback';
  const { code } = req.query || {};

  let exchangeResult = null;
  let activeToken = apiToken;
  let exchangeSuccess = false;
  let exchangeError = null;

  // 1. Se receber um código OAuth via redirect do ClickUp, realiza a troca por access_token
  if (code) {
    if (!clientSecret) {
      return res.status(503).json({
        ok: false,
        error: 'CLICKUP_CLIENT_SECRET não configurado no servidor para exchange OAuth.',
        reason: 'server_misconfigured'
      });
    }

    try {
      const tokenUrl = `https://api.clickup.com/api/v2/oauth/token?client_id=${encodeURIComponent(clientId)}&client_secret=${encodeURIComponent(clientSecret)}&code=${encodeURIComponent(code)}`;
      const tokenResp = await fetch(tokenUrl, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code
        })
      });
      exchangeResult = await tokenResp.json();
      if (tokenResp.ok && exchangeResult?.access_token) {
        activeToken = exchangeResult.access_token;
        exchangeSuccess = true;
      } else {
        exchangeError = exchangeResult;
      }
    } catch (err) {
      exchangeError = { message: err.message };
    }
  }

  // 2. Validação estrita em tempo real contra a API oficial do ClickUp
  let liveUser = null;
  let liveTeams = null;
  let liveVerified = false;
  let authError = null;

  if (activeToken) {
    try {
      const [userRes, teamRes] = await Promise.all([
        fetch('https://api.clickup.com/api/v2/user', {
          headers: { 'Authorization': activeToken }
        }),
        fetch('https://api.clickup.com/api/v2/team', {
          headers: { 'Authorization': activeToken }
        })
      ]);

      if (userRes.ok && teamRes.ok) {
        const userData = await userRes.json();
        const teamData = await teamRes.json();
        liveUser = userData.user || null;
        liveTeams = teamData.teams || null;
        liveVerified = Boolean(liveUser && liveTeams);
      } else {
        authError = `ClickUp API respondeu com erro (User HTTP ${userRes.status}, Team HTTP ${teamRes.status})`;
      }
    } catch (err) {
      authError = `Falha de conexão com a API do ClickUp: ${err.message}`;
    }
  } else {
    authError = 'Nenhum token ClickUp disponível no ambiente.';
  }

  const authorizeUrl = `https://app.clickup.com/api?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}`;

  // Define se a resposta deve ser HTML
  const acceptHeader = req.headers['accept'] || '';
  const wantsHtml = acceptHeader.includes('text/html') && !acceptHeader.includes('application/json') && req.query?.format !== 'json';

  if (!wantsHtml) {
    if (!liveVerified) {
      return res.status(401).json({
        ok: false,
        app: 'skills',
        client_id: clientId,
        status: 'UNAUTHENTICATED',
        error: authError || 'Falha na verificação de identidade com o ClickUp.',
        exchange_error: exchangeError,
        authorize_url: authorizeUrl
      });
    }

    return res.status(200).json({
      ok: true,
      app: 'skills',
      client_id: clientId,
      workspace: {
        id: liveTeams?.[0]?.id,
        name: liveTeams?.[0]?.name
      },
      status: exchangeSuccess ? 'OAUTH_CONNECTED' : 'WORKSPACE_TOKEN_CONNECTED',
      oauth_configured: Boolean(clientId && clientSecret),
      redirect_uri: redirectUri,
      authorize_url: authorizeUrl,
      live_api_validation: {
        verified: true,
        user_id: liveUser?.id,
        username: liveUser?.username,
        email: liveUser?.email,
        workspace_id: liveTeams?.[0]?.id,
        workspace_name: liveTeams?.[0]?.name,
        source: exchangeSuccess ? 'OAUTH_ACCESS_TOKEN' : 'WORKSPACE_API_TOKEN'
      },
      exchange: exchangeSuccess
        ? { success: true, token_type: exchangeResult?.token_type || 'Bearer' }
        : { status: 'STANDALONE_VERIFIED' },
      message: `ClickUp App Skills validado em tempo real com o Workspace ${liveTeams?.[0]?.name} (${liveTeams?.[0]?.id}).`
    });
  }

  // Resposta HTML informativa baseada no estado real
  const statusTitle = liveVerified ? 'App Skills Autenticado e Conectado' : 'App Skills — Aguardando Autenticação';
  const badgeText = liveVerified ? 'Conexão Ativa [BRAIN READY]' : 'Não Conectado';
  const badgeBg = liveVerified ? '#059669' : '#dc2626';

  return res.status(liveVerified ? 200 : 401).send(`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>ClickUp App Skills — ${statusTitle}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0b0f19; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
        .card { background: #111827; border: 1px solid ${liveVerified ? '#059669' : '#b91c1c'}; border-radius: 16px; padding: 2.5rem; max-width: 540px; box-shadow: 0 20px 40px rgba(0,0,0,0.6); text-align: center; }
        .icon { font-size: 3rem; margin-bottom: 0.5rem; }
        h1 { font-size: 1.6rem; color: ${liveVerified ? '#34d399' : '#f87171'}; margin: 0.5rem 0; }
        p { color: #94a3b8; font-size: 0.95rem; line-height: 1.6; }
        .badge { display: inline-block; background: ${badgeBg}; color: white; padding: 0.35rem 0.85rem; border-radius: 9999px; font-size: 0.85rem; font-weight: 600; }
        .details { background: #0f172a; border: 1px solid #1e293b; border-radius: 8px; padding: 1rem; margin-top: 1.5rem; text-align: left; font-size: 0.85rem; color: #cbd5e1; line-height: 1.6; }
        .btn-group { margin-top: 1.5rem; display: flex; gap: 0.75rem; justify-content: center; }
        .btn { display: inline-block; padding: 0.65rem 1.25rem; border-radius: 8px; font-weight: 600; font-size: 0.9rem; text-decoration: none; cursor: pointer; border: none; }
        .btn-primary { background: #6366f1; color: white; }
        .btn-secondary { background: #1f2937; color: #94a3b8; border: 1px solid #374151; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="icon">${liveVerified ? '⚡' : '🔒'}</div>
        <span class="badge">${badgeText}</span>
        <h1>${statusTitle}</h1>
        <p>${liveVerified
          ? 'O aplicativo ClickUp <strong>Skills</strong> foi validado com sucesso em tempo real com a API oficial do ClickUp.'
          : (authError || 'A autenticação com o ClickUp ainda não foi realizada ou expirou.')}</p>
        <div class="details">
          <div><strong>App:</strong> Skills</div>
          <div><strong>Client ID:</strong> ${clientId}</div>
          <div><strong>Workspace:</strong> ${liveTeams?.[0]?.name || 'Não identificado'} (${liveTeams?.[0]?.id || 'N/A'})</div>
          <div><strong>Usuário API:</strong> ${liveUser?.username || 'Não autenticado'} (${liveUser?.email || 'N/A'})</div>
          <div><strong>Status API:</strong> ${liveVerified ? 'ONLINE & VALIDADO VIA CLICKUP API' : 'DESCONECTADO'}</div>
          <div><strong>Redirecionamento:</strong> ${redirectUri}</div>
        </div>
        <div class="btn-group">
          <a href="/" class="btn btn-primary">Painel do Administrador ➔</a>
          <a href="${authorizeUrl}" class="btn btn-secondary">${liveVerified ? 'Re-autenticar OAuth' : 'Autenticar com ClickUp'}</a>
        </div>
      </div>
    </body>
    </html>
  `);
}
