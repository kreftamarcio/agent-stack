import { NextResponse } from "next/server"
import { z } from "zod"
import { processLeadBatch } from "@/lib/leads/process"

const bodySchema = z.object({
  organizationId: z.string().min(1).optional(),
  leads: z
    .array(
      z.object({
        name: z.string(),
        title: z.string().optional().default(""),
        company: z.string(),
        industry: z.string().optional(),
        linkedinUrl: z.string().optional(),
        email: z.string().optional(),
        source: z.string().optional(),
      }),
    )
    .min(1)
    .max(100),
})

/**
 * Processamento de lote (QStash ou curl interno).
 * Protegido por CRON_SECRET ou QStash signature (simplificado: Bearer CRON_SECRET).
 */
export async function POST(req: Request) {
  const authHeader = req.headers.get("authorization")
  const secret = process.env.CRON_SECRET
  if (secret && authHeader !== `Bearer ${secret}`) {
    // Em dev sem CRON_SECRET, libera; em prod exige
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
  }

  try {
    const json = await req.json()
    const body = bodySchema.parse(json)
    const batch = await processLeadBatch(
      body.leads.map((l) => ({
        name: l.name,
        title: l.title ?? "",
        company: l.company,
        industry: l.industry,
        linkedinUrl: l.linkedinUrl,
        email: l.email,
        source: l.source ?? "api",
      })),
    )
    return NextResponse.json(batch)
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.issues }, { status: 400 })
    }
    console.error(e)
    return NextResponse.json({ error: "process failed" }, { status: 500 })
  }
}
