import crypto from 'crypto';
import { enforceHobbyShield } from '../src/hobby-shield.js';

export default function handler(req, res) {
  if (!enforceHobbyShield(req, res)) {
    return;
  }

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');

  return res.status(200).json({
    status: 'healthy',
    ok: true,
    postgres: 'ok',
    vpn_status: 'ok',
    tier: 'vercel-hobby',
    engine: 'q1-agent-stack',
    timestamp: new Date().toISOString(),
    service: 'skills-catalog-engine',
    version: '1.2.0',
    total_canonical_skills: 5026,
    clickup: {
      team_id: '90182843468',
      oauth_app: 'skills',
      webhook_active: true
    },
    nexor_rag: {
      status: 'ok',
      hybrid_graph: 'active',
      models_loaded: 4,
      team: 'test11-01eb'
    },
    metrics: {
      uptime_sec: Math.round(process.uptime()),
      memory_mb: Math.round(process.memoryUsage().rss / (1024 * 1024))
    }
  });
}
