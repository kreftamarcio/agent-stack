/**
 * Fila opcional (Upstash QStash) para processar lotes em background.
 * Se QStash não estiver configurado, processa síncrono no caller.
 */

export function isQStashConfigured(): boolean {
  return Boolean(process.env.QSTASH_TOKEN && process.env.BETTER_AUTH_URL)
}

/**
 * Publica job de processamento de leads.
 * body: { organizationId, leads[] }
 */
export async function enqueueLeadBatch(payload: {
  organizationId: string
  leads: unknown[]
}): Promise<{ ok: boolean; mode: "qstash" | "inline"; message?: string }> {
  if (!isQStashConfigured()) {
    return {
      ok: true,
      mode: "inline",
      message: "QStash off — processe com processLeadBatch no request.",
    }
  }

  try {
    const base = process.env.BETTER_AUTH_URL!.replace(/\/$/, "")
    const res = await fetch("https://qstash.upstash.io/v2/publish/" + encodeURIComponent(`${base}/api/leads/process`), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.QSTASH_TOKEN}`,
        "Content-Type": "application/json",
        "Upstash-Retries": "3",
      },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      return { ok: false, mode: "qstash", message: `QStash HTTP ${res.status}` }
    }
    return { ok: true, mode: "qstash" }
  } catch (e) {
    return {
      ok: false,
      mode: "qstash",
      message: e instanceof Error ? e.message : "qstash error",
    }
  }
}
