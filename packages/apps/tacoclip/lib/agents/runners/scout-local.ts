import {
  extractLeadsFromLocalSearch,
  isLocalBusinessConfigured,
  DEFAULT_SC_COORDS,
} from "@/lib/leads/local-business"
import { getBrHub } from "@/lib/leads/br-regions"
import { withDebugLoop } from "../loop"
import type { AgentResult } from "../types"
import type { RawLead } from "@/lib/leads/types"

export async function runScoutLocal(opts: {
  hubId?: string
  query?: string
  limit?: number
}): Promise<AgentResult<{ leads: RawLead[]; found: number; hub: string }>> {
  const t0 = Date.now()

  if (!isLocalBusinessConfigured()) {
    return {
      ok: true,
      agent: "scout_local",
      durationMs: Date.now() - t0,
      data: { leads: [], found: 0, hub: "none" },
      skipped: true,
      note: "RAPIDAPI_KEY ausente — scout pulado",
    }
  }

  const hub = opts.hubId ? getBrHub(opts.hubId) : getBrHub("floripa")
  const lat = hub?.lat ?? DEFAULT_SC_COORDS.lat
  const lng = hub?.lng ?? DEFAULT_SC_COORDS.lng
  const query = opts.query?.trim() || "assessoria de imprensa marketing"
  const limit = Math.min(opts.limit ?? 8, 15)

  try {
    const { value, attempts } = await withDebugLoop(
      async () => {
        const { leads } = await extractLeadsFromLocalSearch({
          query,
          lat,
          lng,
          limit,
          region: "br",
          language: "pt",
          endpoint: "both",
        })
        return {
          leads,
          found: leads.length,
          hub: hub?.id ?? "floripa",
        }
      },
      { label: "scout_local", maxAttempts: 4, backoffMs: 600 },
    )

    return {
      ok: true,
      agent: "scout_local",
      durationMs: Date.now() - t0,
      data: value,
      attempts,
      note: `query="${query}" hub=${value.hub}`,
    }
  } catch (e) {
    return {
      ok: false,
      agent: "scout_local",
      durationMs: Date.now() - t0,
      error: e instanceof Error ? e.message : "scout falhou",
      skipped: true,
    }
  }
}
