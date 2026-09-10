import crypto from 'crypto';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.replace(/^Bearer\s+/i, '') || req.query?.token;

  if (!token) {
    return res.status(401).json({ ok: false, authenticated: false, error: 'Token não fornecido.' });
  }

  try {
    const authSecret = process.env.PORTAL_AUTH_SECRET || 'q1_jwt_secure_secret_sign_key_2026';
    const decoded = JSON.parse(Buffer.from(token, 'base64url').toString('utf8'));
    const { u, t, s } = decoded;

    // Verificar expiração (ex: 24 horas = 86.400.000 ms)
    const maxAge = 24 * 60 * 60 * 1000;
    if (Date.now() - t > maxAge) {
      return res.status(401).json({ ok: false, authenticated: false, error: 'Sessão expirada. Faça login novamente.' });
    }

    const payload = `${u}:${t}`;
    const expectedSig = crypto.createHmac('sha256', authSecret).update(payload).digest('hex');

    if (s !== expectedSig) {
      return res.status(401).json({ ok: false, authenticated: false, error: 'Assinatura do token inválida.' });
    }

    return res.status(200).json({
      ok: true,
      authenticated: true,
      user: {
        username: u,
        role: 'ADMINISTRATOR',
        workspace: 'Q1 Digital (90182843468)'
      }
    });

  } catch (err) {
    return res.status(401).json({ ok: false, authenticated: false, error: 'Token inválido ou corrompido.' });
  }
}
