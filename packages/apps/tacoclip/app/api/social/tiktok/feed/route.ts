import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { z } from "zod"
import { auth } from "@/lib/auth"
import {
  isTikTokApiConfigured,
  tiktokUserFeed,
  tiktokUserProfile,
  parseTikTokFeed,
} from "@/lib/tiktok/client"

const querySchema = z.object({
  username: z.string().min(1),
  profile: z
    .enum(["0", "1", "true", "false"])
    .optional()
    .transform((v) => v === "1" || v === "true"),
})

/**
 * GET /api/social/tiktok/feed?username=khaby.lame
 * GET /api/social/tiktok/feed?username=khaby.lame&profile=1
 *
 * TikTok RapidAPI (tiktok-api-fast-reliable-data-scraper).
 */
export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  }

  if (!isTikTokApiConfigured()) {
    return NextResponse.json(
      { ok: false, error: "RAPIDAPI_KEY ausente para TikTok" },
      { status: 503 },
    )
  }

  try {
    const sp = new URL(req.url).searchParams
    const q = querySchema.parse({
      username: sp.get("username") || undefined,
      profile: sp.get("profile") || undefined,
    })

    const feed = await tiktokUserFeed(q.username)
    if (!feed.ok) {
      return NextResponse.json(
        { ok: false, error: feed.error },
        { status: feed.status && feed.status >= 400 ? feed.status : 422 },
      )
    }

    const videos = parseTikTokFeed(feed.data)
    let profile: unknown = null
    if (q.profile) {
      const p = await tiktokUserProfile(q.username)
      if (p.ok) profile = p.data
    }

    return NextResponse.json({
      ok: true,
      username: q.username.replace(/^@/, ""),
      count: videos.length,
      videos,
      profile,
      host:
        process.env.RAPIDAPI_TIKTOK_HOST ||
        "tiktok-api-fast-reliable-data-scraper.p.rapidapi.com",
    })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "erro" },
      { status: 400 },
    )
  }
}
