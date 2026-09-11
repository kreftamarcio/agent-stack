import { pool } from "@/lib/db"
import { isRapidApiConfigured, getRapidApiKeys } from "@/lib/rapidapi/client"
import { isVectorConfigured } from "@/lib/leads/vector"
import { isGroqConfigured, getGroqKeys, probeGroqLive } from "@/lib/ai/groq"
import { withDebugLoop, timed } from "../loop"
import type { AgentResult } from "../types"

export type HealthGateData = {
  neon: boolean
  rapidapi: boolean
  upstash: boolean
  groqConfigured: boolean
  rapidKeys: number
  groqKeys: number
  details: string[]
}

export async function runHealthGate(): Promise<AgentResult<HealthGateData>> {
  const t0 = Date.now()
  try {
    const { value, attempts } = await withDebugLoop(
      async () => {
        const { durationMs: _d, value: data } = await timed(async () => {
          const details: string[] = []
          let neon = false
          try {
            const r = await pool.query("select 1::int as ok")
            neon = r.rows[0]?.ok === 1
            details.push(neon ? "neon:ok" : "neon:fail")
          } catch (e) {
            details.push(
              `neon:error:${e instanceof Error ? e.message.slice(0, 60) : "x"}`,
            )
          }

          const rapidapi = isRapidApiConfigured()
          details.push(
            rapidapi
              ? `rapidapi:keys=${getRapidApiKeys().length}`
              : "rapidapi:off",
          )

          let upstash = false
          if (isVectorConfigured()) {
            try {
              const res = await fetch(
                `${process.env.UPSTASH_VECTOR_REST_URL}/info`,
                {
                  headers: {
                    Authorization: `Bearer ${process.env.UPSTASH_VECTOR_REST_TOKEN}`,
                  },
                  signal: AbortSignal.timeout(12_000),
                },
              )
              upstash = res.ok
              details.push(upstash ? "upstash:ok" : `upstash:http_${res.status}`)
            } catch {
              details.push("upstash:error")
            }
          } else {
            details.push("upstash:off")
          }

          let groqConfigured = isGroqConfigured()
          if (groqConfigured) {
            const live = await probeGroqLive()
            groqConfigured = live.ok
            details.push(
              live.ok
                ? `groq:live ${live.detail}`
                : `groq:fail ${live.detail}`,
            )
          } else {
            details.push("groq:off")
          }

          if (!neon) throw new Error("Neon indisponível")

          return {
            neon,
            rapidapi,
            upstash,
            groqConfigured,
            rapidKeys: getRapidApiKeys().length,
            groqKeys: getGroqKeys().length,
            details,
          } satisfies HealthGateData
        })
        return data
      },
      { label: "health", maxAttempts: 3 },
    )

    return {
      ok: true,
      agent: "health",
      durationMs: Date.now() - t0,
      data: value,
      attempts,
    }
  } catch (e) {
    return {
      ok: false,
      agent: "health",
      durationMs: Date.now() - t0,
      error: e instanceof Error ? e.message : "health gate falhou",
      fatal: true,
    }
  }
}
