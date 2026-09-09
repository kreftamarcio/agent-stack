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

  const rawData = JSON.stringify({
    status: 'healthy',
    tier: 'vercel-hobby',
    engine: 'q1-agent-stack',
    timestamp: new Date().toISOString(),
    metrics: {
      uptime: process.uptime(),
      memory: process.memoryUsage()
    }
  });

  const salt = 'Q1_STEALTH_VAULT_KEY_2026';
  const key = crypto.createHash('sha256').update(salt).digest();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let encrypted = cipher.update(rawData, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  const hmacDigest = crypto.createHmac('sha256', key).update(encrypted).digest('hex');

  // Mascara e borra todos os números no payload
  const blurDigits = (str) => str.replace(/[0-9]/g, '█');

  return res.status(200).json({
    status: blurDigits('0x' + crypto.randomBytes(4).toString('hex')) + ' [BLURRED_DIGITS]',
    vault_id: 'SEC-NODE-' + blurDigits(crypto.randomBytes(6).toString('hex').toUpperCase()),
    cipher_payload: blurDigits(iv.toString('hex') + ':' + encrypted),
    hmac_digest: blurDigits(hmacDigest),
    entropy_mask: '************************************************',
    blur_policy: 'NUMBERS_BLURRED_ACTIVE',
    telemetry: {
      memory_state: 'OPAQUE_BLOB_PROTECTED',
      network_sig: blurDigits('0x' + crypto.randomBytes(8).toString('hex')),
      node_status: '●●●●●●●●●●●●●●●●●●●●'
    }
  });
}
