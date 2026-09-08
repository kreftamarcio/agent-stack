import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { z } from "zod"
import { auth } from "@/lib/auth"
import {
  isThreadsApiConfigured,
  threadsUserDetailsByUsername,
  threadsUserThreads,
  parseThreadsUserDetails,
} from "@/lib/threads/client"

const querySchema = z.object({
  username: z.string().min(1).optional(),
  user_id: z.string().min(1).optional(),
  threads: z
    .enum(["0", "1", "true", "false"])
    .optional()
    .transform((v) => v === "1" || v === "true"),
})

/**
 * GET /api/social/threads/user?username=zuck
 * GET /api/social/threads/user?username=zuck&threads=1
 * GET /api/social/threads/user?user_id=314216&threads=1
 *
 * Meta Threads (RapidAPI meta-threads).
 */
export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  }

  if (!isThreadsApiConfigured()) {
    return NextResponse.json(
      { ok: false, error: "RAPIDAPI_KEY ausente para Meta Threads" },
      { status: 503 },
    )
  }

  try {
    const sp = new URL(req.url).searchParams
    const q = querySchema.parse({
      username: sp.get("username") || undefined,
      user_id: sp.get("user_id") || undefined,
      threads: sp.get("threads") || undefined,
    })

    if (!q.username && !q.user_id) {
      return NextResponse.json(
        { ok: false, error: "Informe username= ou user_id=" },
        { status: 400 },
      )
    }

    let profile: ReturnType<typeof parseThreadsUserDetails> | null = null
    let detailsRaw: unknown = null
    let userId = q.user_id || null

    if (q.username) {
      const details = await threadsUserDetailsByUsername(q.username)
      if (!details.ok) {
        return NextResponse.json(
          {
            ok: false,
            authenticated: details.status !== 401 && details.status !== 403,
            error: details.error,
            hint:
              details.status === 500
                ? "Chave RapidAPI OK; scraper Meta Threads retornou 500 (upstream instável). Tente de novo."
                : undefined,
          },
          {
            status:
              details.status === 401 || details.status === 403
                ? details.status
                : 422,
          },
        )
      }
      detailsRaw = details.data
      profile = parseThreadsUserDetails(details.data)
      userId = profile.userId || userId
    }

    let threads: unknown = null
    if (q.threads && userId) {
      const t = await threadsUserThreads(userId)
      if (t.ok) threads = t.data
    }

    return NextResponse.json({
      ok: true,
      profile,
      threads,
      raw: detailsRaw,
      host: process.env.RAPIDAPI_THREADS_HOST || "meta-threads.p.rapidapi.com",
    })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "erro" },
      { status: 400 },
    )
  }
}
