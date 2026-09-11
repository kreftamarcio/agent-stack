import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { z } from "zod"
import { auth } from "@/lib/auth"
import {
  instagramCommunityStats,
  instagramCommunityPosts,
  formatIgStatsDate,
  isInstagramStatsConfigured,
} from "@/lib/instagram/stats-client"

const querySchema = z.object({
  url: z.string().min(3).optional(),
  username: z.string().min(1).optional(),
  posts: z
    .enum(["0", "1", "true", "false"])
    .optional()
    .transform((v) => v === "1" || v === "true"),
  days: z.coerce.number().int().min(1).max(365).optional(),
})

/**
 * GET /api/social/instagram/community?url=https://instagram.com/therock/
 * GET /api/social/instagram/community?username=therock&posts=1&days=30
 *
 * Estatísticas de perfil (Instagram Statistics API / RapidAPI).
 */
export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  }

  if (!isInstagramStatsConfigured()) {
    return NextResponse.json(
      { ok: false, error: "RAPIDAPI_KEY ausente para Instagram Statistics" },
      { status: 503 },
    )
  }

  try {
    const sp = new URL(req.url).searchParams
    const q = querySchema.parse({
      url: sp.get("url") || undefined,
      username: sp.get("username") || undefined,
      posts: sp.get("posts") || undefined,
      days: sp.get("days") || undefined,
    })

    const target = q.url || q.username
    if (!target) {
      return NextResponse.json(
        { ok: false, error: "Informe url= ou username=" },
        { status: 400 },
      )
    }

    const community = await instagramCommunityStats(target)
    if (!community.ok) {
      return NextResponse.json(
        { ok: false, error: community.error },
        { status: community.status && community.status >= 400 ? community.status : 422 },
      )
    }

    let posts: unknown[] | undefined
    if (q.posts) {
      const days = q.days ?? 30
      const to = new Date()
      const from = new Date(Date.now() - days * 86_400_000)
      const postsRes = await instagramCommunityPosts(target, {
        from: formatIgStatsDate(from),
        to: formatIgStatsDate(to),
      })
      if (postsRes.ok) posts = postsRes.posts
    }

    return NextResponse.json({
      ok: true,
      stats: community.stats,
      posts: posts ?? null,
      host: process.env.RAPIDAPI_IG_STATS_HOST || "instagram-statistics-api.p.rapidapi.com",
    })
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        error: e instanceof Error ? e.message : "erro",
      },
      { status: 400 },
    )
  }
}
