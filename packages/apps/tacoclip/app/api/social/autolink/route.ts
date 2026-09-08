import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { socialAutolink, socialUrlToArticle } from "@/lib/social/autolink"

const bodySchema = z.object({
  url: z.string().url(),
  asArticle: z.boolean().optional(),
})

/**
 * POST /api/social/autolink
 * Resolve metadados reais de TikTok/YouTube/Instagram a partir da URL.
 * Auth: sessão Better Auth.
 */
export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  }

  try {
    const json = await req.json()
    const body = bodySchema.parse(json)
    const result = await socialAutolink(body.url)

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: 422 },
      )
    }

    let article = null
    if (body.asArticle) {
      article = await socialUrlToArticle(body.url)
    }

    return NextResponse.json({
      ok: true,
      source: result.source,
      id: result.id,
      author: result.author,
      title: result.title,
      thumbnail: result.thumbnail,
      duration: result.duration,
      url: result.url,
      statistics: result.statistics,
      mediasCount: result.medias.length,
      // não devolver todos os media URLs brutos (podem ser longos) — só se precisar
      medias: result.medias.slice(0, 3).map((m) => ({
        type: m.type,
        quality: m.quality || m.label,
        ext: m.ext,
        hasUrl: Boolean(m.url),
      })),
      article,
    })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.issues }, { status: 400 })
    }
    console.error(e)
    return NextResponse.json({ error: "autolink failed" }, { status: 500 })
  }
}
