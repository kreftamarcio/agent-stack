import fs from 'fs';
import path from 'path';
import masterHandler from './master-webhook.js';
import { enforceHobbyShield } from '../src/hobby-shield.js';
import { getPortalHtml } from '../src/portal-template.js';

let cachedHtml = null;

function loadPortalHtml() {
  if (cachedHtml) return cachedHtml;
  try {
    const candidatePaths = [
      path.join(process.cwd(), 'public', 'index.html'),
      path.join(process.cwd(), 'index.html')
    ];
    for (const p of candidatePaths) {
      if (fs.existsSync(p)) {
        cachedHtml = fs.readFileSync(p, 'utf8');
        return cachedHtml;
      }
    }
  } catch (_) {}
  cachedHtml = getPortalHtml();
  return cachedHtml;
}

export default async function handler(req, res) {
  // 1. Aplicação do Firewall Hobby Shield
  if (!enforceHobbyShield(req, res)) {
    return;
  }

  // 2. Para POST, OPTIONS, PUT, HEAD, PATCH: Age como Webhook com Autenticação Forçada!
  if (req.method !== 'GET') {
    return masterHandler(req, res);
  }

  // 3. Intercepta OAuth callback — se ClickUp redirecionou com ?code=, delega ao handler OAuth
  if (req.query?.code) {
    const { default: oauthCallback } = await import('./oauth/callback.js');
    return oauthCallback(req, res);
  }

  // 4. Para GET: Entrega a página autenticada com Gateway de Acesso Seguro e Dashboard
  const html = loadPortalHtml();
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10, stale-while-revalidate=60');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
  return res.status(200).send(html);
}
