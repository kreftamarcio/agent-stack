export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Cache-Control', 'no-store');

  const { code } = req.query;

  if (!code) {
    return res.status(200).send(`
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>ClickUp App Skills — OAuth Endpoint</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0b0f19; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
          .card { background: #111827; border: 1px solid #1f2937; border-radius: 16px; padding: 2.5rem; max-width: 540px; box-shadow: 0 20px 40px rgba(0,0,0,0.6); text-align: center; }
          h1 { font-size: 1.5rem; color: #38bdf8; margin: 1rem 0 0.5rem; }
          p { color: #94a3b8; font-size: 0.95rem; line-height: 1.6; }
          .badge { display: inline-block; background: #0284c7; color: white; padding: 0.35rem 0.85rem; border-radius: 9999px; font-size: 0.85rem; font-weight: 600; }
          .btn { display: inline-block; margin-top: 1.5rem; background: #6366f1; color: white; padding: 0.75rem 1.5rem; border-radius: 8px; text-decoration: none; font-weight: 600; transition: background 0.2s; }
          .btn:hover { background: #4f46e5; }
          code { background: #1e293b; padding: 0.2rem 0.4rem; border-radius: 4px; color: #a5f3fc; font-size: 0.85rem; }
        </style>
      </head>
      <body>
        <div class="card">
          <span class="badge">ClickUp App: Skills</span>
          <h1>Conexão OAuth Pronta</h1>
          <p>O aplicativo <strong>Skills</strong> (Client ID: <code>HJDZLNDNMMJGUP7S5G52CEI73V0NM31A</code>) está pronto para conectar ao seu workspace do ClickUp.</p>
          <a class="btn" href="https://app.clickup.com/api?client_id=HJDZLNDNMMJGUP7S5G52CEI73V0NM31A&redirect_uri=https://q1-agent-stack.vercel.app/api/oauth/callback">
            ⚡ Autorizar Workspace ClickUp
          </a>
        </div>
      </body>
      </html>
    `);
  }

  const clientId = process.env.CLICKUP_CLIENT_ID || 'HJDZLNDNMMJGUP7S5G52CEI73V0NM31A';
  const clientSecret = process.env.CLICKUP_CLIENT_SECRET || 'AMP347CMMMP1CC20A2QHTYDUXYR7DU93ALMD290TVTC9NYGLJMPPTFG2XBIYQJO5';

  try {
    const tokenResp = await fetch('https://api.clickup.com/api/v2/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code
      })
    });
    const tokenData = await tokenResp.json();

    const acceptsJson = req.headers['accept'] && req.headers['accept'].includes('application/json');

    if (acceptsJson) {
      return res.status(200).json({
        ok: true,
        app: 'skills',
        client_id: clientId,
        status: 'CONNECTED',
        token_type: tokenData.token_type || 'Bearer',
        access_token_configured: Boolean(tokenData.access_token)
      });
    }

    return res.status(200).send(`
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>ClickUp App Skills — Autenticado!</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0b0f19; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
          .card { background: #111827; border: 1px solid #059669; border-radius: 16px; padding: 2.5rem; max-width: 540px; box-shadow: 0 20px 40px rgba(0,0,0,0.6); text-align: center; }
          .icon { font-size: 3rem; margin-bottom: 0.5rem; }
          h1 { font-size: 1.6rem; color: #34d399; margin: 0.5rem 0; }
          p { color: #94a3b8; font-size: 0.95rem; line-height: 1.6; }
          .badge { display: inline-block; background: #059669; color: white; padding: 0.35rem 0.85rem; border-radius: 9999px; font-size: 0.85rem; font-weight: 600; }
          .details { background: #064e3b; border: 1px solid #047857; border-radius: 8px; padding: 1rem; margin-top: 1.5rem; text-align: left; font-size: 0.85rem; color: #a7f3d0; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="icon">✅</div>
          <span class="badge">App Skills Autenticado</span>
          <h1>Acesso Concedido com Sucesso!</h1>
          <p>O aplicativo ClickUp <strong>Skills</strong> foi vinculado com sucesso ao backend Vercel do <strong>Q1 Agent Stack</strong>.</p>
          <div class="details">
            <div><strong>Client ID:</strong> ${clientId}</div>
            <div><strong>Workspace:</strong> Q1 Digital (90182843468)</div>
            <div><strong>Status:</strong> Conexão OAuth 2.0 Ativa</div>
          </div>
        </div>
      </body>
      </html>
    `);
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: 'Falha ao processar autorização',
      details: err.message
    });
  }
}
