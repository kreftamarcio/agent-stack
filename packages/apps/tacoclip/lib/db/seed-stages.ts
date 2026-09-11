import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { stages } from "@/lib/db/schema"

export const DEFAULT_STAGES = [
  { name: "Briefing", color: "#6366f1", position: 0, isDone: false },
  { name: "Em produção", color: "#FF9900", position: 1, isDone: false },
  { name: "Revisão", color: "#eab308", position: 2, isDone: false },
  { name: "Aprovação", color: "#22c55e", position: 3, isDone: false },
  { name: "Publicado / Entregue", color: "#64748b", position: 4, isDone: true },
] as const

/** Idempotente: só cria se a org ainda não tiver stages. */
export async function ensureDefaultStages(organizationId: string) {
  const existing = await db
    .select({ id: stages.id })
    .from(stages)
    .where(eq(stages.organizationId, organizationId))
    .limit(1)

  if (existing.length) return

  await db.insert(stages).values(
    DEFAULT_STAGES.map((s) => ({
      organizationId,
      name: s.name,
      color: s.color,
      position: s.position,
      isDone: s.isDone,
    })),
  )
}
