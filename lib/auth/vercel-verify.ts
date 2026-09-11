export interface VercelAuthResult {
  ok: boolean;
  authenticated: boolean;
  project?: {
    id: string;
    name: string;
    accountId: string;
    latestDeployments?: Array<{
      id: string;
      url: string;
      state: string;
      createdAt: number;
    }>;
  };
  error?: string;
  reason?: 'missing_token' | 'api_unauthorized' | 'network_error';
}

export async function verifyVercelToken(
  token: string | undefined = process.env.VERCEL_TOKEN,
  projectId: string = process.env.VERCEL_PROJECT_ID || 'prj_vuInm1wNt5Q20fuVC9IktUIazOx4'
): Promise<VercelAuthResult> {
  if (!token) {
    return {
      ok: false,
      authenticated: false,
      reason: 'missing_token',
      error: 'VERCEL_TOKEN ausente no ambiente de execução.'
    };
  }

  try {
    const url = `https://api.vercel.com/v9/projects/${encodeURIComponent(projectId)}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!res.ok) {
      return {
        ok: false,
        authenticated: false,
        reason: 'api_unauthorized',
        error: `Vercel API retornou HTTP ${res.status}`
      };
    }

    const data = await res.json();
    const isAuthed = Boolean(data?.id && data?.id === projectId);

    return {
      ok: isAuthed,
      authenticated: isAuthed,
      project: {
        id: data.id,
        name: data.name,
        accountId: data.accountId
      }
    };
  } catch (err: any) {
    return {
      ok: false,
      authenticated: false,
      reason: 'network_error',
      error: err.message
    };
  }
}
