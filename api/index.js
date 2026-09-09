import fs from 'fs';
import path from 'path';
import masterHandler from './master-webhook.js';
import { enforceHobbyShield } from '../src/hobby-shield.js';

let cachedHtml = null;

export default async function handler(req, res) {
  // 1. Aplicação do Firewall Hobby Shield
  if (!enforceHobbyShield(req, res)) {
    return;
  }

  // 2. Para POST, OPTIONS, PUT, HEAD, PATCH: Age como Webhook com Autenticação Forçada!
  if (req.method !== 'GET') {
    return masterHandler(req, res);
  }

  // 3. Para GET: Entrega a página com o botão gigantesco ATIVAR (com Edge Cache ativado)
  if (!cachedHtml) {
    try {
      const candidates = [
        path.join(process.cwd(), 'index.html'),
        path.join(process.cwd(), 'public-index.html'),
        path.join(process.cwd(), 'public', 'index.html')
      ];
      for (const p of candidates) {
        if (fs.existsSync(p)) {
          cachedHtml = fs.readFileSync(p, 'utf8');
          break;
        }
      }
    } catch (e) {
      console.error('Falha ao ler index.html:', e);
    }
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // Cache no Edge da Vercel: 10 minutos de cache fresco, 24 horas stale-while-revalidate.
  // Economiza 99% das chamadas serverless no plano Hobby!
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=86400');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
  return res.status(200).send(cachedHtml || '<h1>ATIVAR</h1>');
}
