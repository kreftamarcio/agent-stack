import { db } from "@/lib/db"
import { activityLog } from "@/lib/db/schema"
import type { ActivityAction, ActivityEntityType } from "@/types/agency"

export async function logActivity(input: {
  organizationId: string
  actorUserId?: string | null
  entityType: ActivityEntityType
  entityId: string
  action: ActivityAction
  summary: string
  meta?: Record<string, unknown>
}) {
  await db.insert(activityLog).values({
    organizationId: input.organizationId,
    actorUserId: input.actorUserId ?? null,
    entityType: input.entityType,
    entityId: input.entityId,
    action: input.action,
    summary: input.summary,
    meta: input.meta ?? {},
  })
}
