import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { z } from "zod"
import { auth } from "@/lib/auth"
import {
  fetchMediaComments,
  summarizeComments,
} from "@/lib/social/instagram"

const bodySchema = z.object({
  mediaId: z.string().min(3),
  amount: z.number().int().min(1).max(100).optional(),
})

/**
 * POST /api/social/instagram/comments
 * Body: { "mediaId": "3410747375005229467", "amount": 50 }
 *
 * Comentários reais do Instagram (RapidAPI instagram-scraper-ai1).
 */
export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  }

  try {
    const json = await req.json()
    const body = bodySchema.parse(json)
    const result = await fetchMediaComments(body.mediaId, {
      amount: body.amount ?? 50,
    })

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error, mediaId: result.mediaId },
        { status: 422 },
      )
    }

    return NextResponse.json({
      ok: true,
      ...summarizeComments(result),
      // lista completa (até amount) p/ análise
      comments: result.comments.map((c) => ({
        pk: c.pk,
        text: c.text,
        likes: c.comment_like_count || 0,
        created_at: c.created_at,
        user: c.user?.username,
        verified: c.user?.is_verified || false,
      })),
    })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.issues }, { status: 400 })
    }
    console.error(e)
    return NextResponse.json({ error: "instagram comments failed" }, { status: 500 })
  }
}

/** GET ?media_id=...&amount=50 */
export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const mediaId = searchParams.get("media_id") || searchParams.get("mediaId")
  const amount = Number(searchParams.get("amount") || "50")

  if (!mediaId) {
    return NextResponse.json(
      { error: "media_id obrigatório" },
      { status: 400 },
    )
  }

  const result = await fetchMediaComments(mediaId, {
    amount: Number.isFinite(amount) ? amount : 50,
  })

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: 422 },
    )
  }

  return NextResponse.json({
    ok: true,
    ...summarizeComments(result),
    comments: result.comments,
  })
}
