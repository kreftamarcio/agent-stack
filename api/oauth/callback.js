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
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
          .card { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 2rem; max-width: 520px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
          h1 { font-size: 1.4rem; color: #38bdf8; margin-top: 0; }
          p { color: #94a3b8; line-height: 1.6; }
          .badge { display: inline-block; background: #0284c7; color: white; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.85rem; font-weight: 600; margin-bottom: 1rem; }
          code { background: #0f172a; padding: 0.2rem 0.4rem; border-radius: 4px; color: #a5f3fc; font-size: 0.9rem; }
        </style>
      </head>
      <body>
        <div class="card">
          <span class="badge">ClickUp App: skills</span>
          <h1>Endpoint OAuth Pronto</h1>
          <p>Este é o endpoint de redirecionamento configurado para o aplicativo <strong>skills</strong> do ClickUp.</p>
          <p>Redirect URI: <code>https://q1-agent-stack.vercel.app/api/oauth/callback</code></p>
          <p>Status: <strong>Pronto para receber código de autorização</strong>.</p>
        </div>
      </body>
      </html>
    `);
  }

  // Se receber o código de autorização via OAuth
  const clientId = process.env.CLICKUP_CLIENT_ID;
  const clientSecret = process.env.CLICKUP_CLIENT_SECRET;

  if (clientId && clientSecret) {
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
      return res.status(200).json({
        ok: true,
        app: 'skills',
        message: 'Aplicativo ClickUp autenticado com sucesso via OAuth 2.0',
        token_type: tokenData.token_type,
        scope: tokenData.scope
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: 'Falha ao trocar código por access_token',
        details: err.message
      });
    }
  }

  return res.status(200).send(`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>ClickUp App Skills — Código Recebido</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
        .card { background: #1e293b; border: 1px solid #10b981; border-radius: 12px; padding: 2rem; max-width: 520px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
        h1 { font-size: 1.4rem; color: #34d399; margin-top: 0; }
        p { color: #94a3b8; line-height: 1.6; }
        .badge { display: inline-block; background: #059669; color: white; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.85rem; font-weight: 600; margin-bottom: 1rem; }
        code { background: #0f172a; padding: 0.2rem 0.4rem; border-radius: 4px; color: #a7f3d0; font-size: 0.9rem; word-break: break-all; }
      </style>
    </head>
    <body>
      <div class="card">
        <span class="badge">Autorização Concluída</span>
        <h1>Código de Autorização Recebido</h1>
        <p>O aplicativo ClickUp <strong>skills</strong> foi autorizado com sucesso!</p>
        <p>Código temporário:</p>
        <p><code>${code}</code></p>
      </div>
    </body>
    </html>
  `);
}
