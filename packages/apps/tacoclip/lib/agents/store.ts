import { desc, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { agentRuns } from "@/lib/db/schema"

export async function listAgentRuns(organizationId: string, limit = 10) {
  return db
    .select()
    .from(agentRuns)
    .where(eq(agentRuns.organizationId, organizationId))
    .orderBy(desc(agentRuns.createdAt))
    .limit(limit)
}
