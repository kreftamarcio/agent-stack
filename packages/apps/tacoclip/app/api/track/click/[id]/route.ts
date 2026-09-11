import { NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { dispatchLogs } from "@/lib/db/schema"
import { safeTrackingRedirect } from "@/lib/communication/email-tracking"

export const dynamic = "force-dynamic"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const redirect = safeTrackingRedirect(req.nextUrl.searchParams.get("redirect"))

  await db
    .update(dispatchLogs)
    .set({ status: "clicked", clickedAt: new Date() })
    .where(eq(dispatchLogs.id, id))

  if (!redirect) {
    return NextResponse.json({ error: "redirect inválido" }, { status: 400 })
  }
  return NextResponse.redirect(redirect)
}
