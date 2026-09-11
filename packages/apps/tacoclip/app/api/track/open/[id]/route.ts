import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { dispatchLogs } from "@/lib/db/schema"

export const dynamic = "force-dynamic"

const PIXEL = Buffer.from(
  "R0lGODlhAQABAPAAAP///wAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==",
  "base64",
)

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  await db
    .update(dispatchLogs)
    .set({ status: "opened", openedAt: new Date() })
    .where(eq(dispatchLogs.id, id))

  return new Response(PIXEL, {
    headers: {
      "Content-Type": "image/gif",
      "Cache-Control": "no-store, max-age=0",
    },
  })
}
