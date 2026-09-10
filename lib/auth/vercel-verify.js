export async function verifyVercelToken(
  token = process.env.VERCEL_TOKEN,
  projectId = process.env.VERCEL_PROJECT_ID || 'prj_vuInm1wNt5Q20fuVC9IktUIazOx4'
) {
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
  } catch (err) {
    return {
      ok: false,
      authenticated: false,
      reason: 'network_error',
      error: err.message
    };
  }
}
