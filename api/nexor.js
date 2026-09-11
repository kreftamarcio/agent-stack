import fs from 'fs';
import path from 'path';
import { enforceHobbyShield } from '../src/hobby-shield.js';

let cachedHtml = null;

function loadNexorHtml() {
  if (cachedHtml) return cachedHtml;
  try {
    const candidatePaths = [
      path.join(process.cwd(), 'public', 'nexor.html'),
      path.join(process.cwd(), 'nexor.html')
    ];
    for (const p of candidatePaths) {
      if (fs.existsSync(p)) {
        cachedHtml = fs.readFileSync(p, 'utf8');
        return cachedHtml;
      }
    }
  } catch (_) {}
  return cachedHtml;
}

export default function handler(req, res) {
  if (!enforceHobbyShield(req, res)) {
    return;
  }

  const html = loadNexorHtml();
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10, stale-while-revalidate=60');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
  return res.status(200).send(html);
}
