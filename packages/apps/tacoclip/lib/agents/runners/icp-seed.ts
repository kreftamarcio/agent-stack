import { ensureIcpSeed, isVectorConfigured } from "@/lib/leads/vector"
import { withDebugLoop } from "../loop"
import type { AgentResult } from "../types"

export async function runIcpSeed(): Promise<
  AgentResult<{ seeded: boolean; mode: "vector" | "skip" }>
> {
  const t0 = Date.now()

  if (!isVectorConfigured()) {
    return {
      ok: true,
      agent: "icp_seed",
      durationMs: Date.now() - t0,
      data: { seeded: false, mode: "skip" },
      skipped: true,
      note: "Upstash Vector não configurado — scoring usará heurística",
    }
  }

  try {
    const { value, attempts } = await withDebugLoop(
      async () => {
        const r = await ensureIcpSeed()
        if (!r.ok && "skipped" in r && r.skipped) {
          return { seeded: false, mode: "skip" as const }
        }
        return { seeded: true, mode: "vector" as const }
      },
      { label: "icp_seed", maxAttempts: 4 },
    )

    return {
      ok: true,
      agent: "icp_seed",
      durationMs: Date.now() - t0,
      data: value,
      attempts,
    }
  } catch (e) {
    return {
      ok: false,
      agent: "icp_seed",
      durationMs: Date.now() - t0,
      error: e instanceof Error ? e.message : "icp seed falhou",
      skipped: true, // não bloqueia o ciclo — fallback heurística
    }
  }
}
