import { describe, it, expect } from 'vitest';
import { verifyVercelToken } from './vercel-verify.js';

describe('verifyVercelToken', () => {
  it('returns missing_token when token is undefined', async () => {
    const res = await verifyVercelToken(undefined, 'prj_test');
    expect(res.ok).toBe(false);
    expect(res.authenticated).toBe(false);
    expect(res.reason).toBe('missing_token');
  });

  it('returns api_unauthorized on invalid token', async () => {
    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = (async () => ({
        ok: false,
        status: 401,
        statusText: 'Unauthorized'
      })) as typeof fetch;

      const res = await verifyVercelToken('invalid_token_123', 'prj_test');
      expect(res.ok).toBe(false);
      expect(res.authenticated).toBe(false);
      expect(res.reason).toBe('api_unauthorized');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('authenticates successfully with live valid token if available in env', async () => {
    const liveToken = process.env.VERCEL_TOKEN;
    if (!liveToken) return;

    const res = await verifyVercelToken(liveToken, 'prj_vuInm1wNt5Q20fuVC9IktUIazOx4');
    expect(res.ok).toBe(true);
    expect(res.authenticated).toBe(true);
    expect(res.project?.id).toBe('prj_vuInm1wNt5Q20fuVC9IktUIazOx4');
  });
});
