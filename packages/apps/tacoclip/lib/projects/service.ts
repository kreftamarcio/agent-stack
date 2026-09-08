import { and, asc, eq, isNull } from "drizzle-orm"
import { db } from "@/lib/db"
import { agencyClients, agencyProjects, stages } from "@/lib/db/schema"
import { logActivity } from "@/lib/db/activity"
import { ensureProjectDriveFolder } from "@/lib/drive/service"
import type { ProjectPriority } from "@/types/agency"

export async function listProjects(organizationId: string) {
  return db
    .select({
      project: agencyProjects,
      clientName: agencyClients.name,
      stageName: stages.name,
      stageColor: stages.color,
    })
    .from(agencyProjects)
    .innerJoin(agencyClients, eq(agencyProjects.clientId, agencyClients.id))
    .innerJoin(stages, eq(agencyProjects.stageId, stages.id))
    .where(
      and(
        eq(agencyProjects.organizationId, organizationId),
        isNull(agencyProjects.deletedAt),
      ),
    )
    .orderBy(asc(stages.position), asc(agencyProjects.position))
}

export async function listPipeline(organizationId: string) {
  const orgStages = await db
    .select()
    .from(stages)
    .where(eq(stages.organizationId, organizationId))
    .orderBy(asc(stages.position))

  const rows = await listProjects(organizationId)

  return orgStages.map((stage) => ({
    stage,
    projects: rows
      .filter((r) => r.project.stageId === stage.id)
      .map((r) => ({
        ...r.project,
        clientName: r.clientName,
      })),
  }))
}

export async function getProject(organizationId: string, projectId: string) {
  const [row] = await db
    .select({
      project: agencyProjects,
      clientName: agencyClients.name,
      stageName: stages.name,
    })
    .from(agencyProjects)
    .innerJoin(agencyClients, eq(agencyProjects.clientId, agencyClients.id))
    .innerJoin(stages, eq(agencyProjects.stageId, stages.id))
    .where(
      and(
        eq(agencyProjects.id, projectId),
        eq(agencyProjects.organizationId, organizationId),
        isNull(agencyProjects.deletedAt),
      ),
    )
    .limit(1)
  return row ?? null
}

export async function createProject(input: {
  organizationId: string
  userId: string
  clientId: string
  stageId: string
  name: string
  description?: string
  priority?: ProjectPriority
}) {
  const [client] = await db
    .select({ id: agencyClients.id })
    .from(agencyClients)
    .where(
      and(
        eq(agencyClients.id, input.clientId),
        eq(agencyClients.organizationId, input.organizationId),
        isNull(agencyClients.deletedAt),
      ),
    )
    .limit(1)
  if (!client) throw new Error("Cliente inválido para esta organização.")

  const [stage] = await db
    .select({ id: stages.id })
    .from(stages)
    .where(
      and(eq(stages.id, input.stageId), eq(stages.organizationId, input.organizationId)),
    )
    .limit(1)
  if (!stage) throw new Error("Etapa inválida para esta organização.")

  const [row] = await db
    .insert(agencyProjects)
    .values({
      organizationId: input.organizationId,
      clientId: input.clientId,
      stageId: input.stageId,
      name: input.name.trim(),
      description: input.description || null,
      priority: input.priority ?? "medium",
      position: 0,
      createdBy: input.userId,
      updatedBy: input.userId,
    })
    .returning()

  await logActivity({
    organizationId: input.organizationId,
    actorUserId: input.userId,
    entityType: "project",
    entityId: row.id,
    action: "created",
    summary: `Projeto criado: ${row.name}`,
    meta: { clientId: input.clientId, stageId: input.stageId },
  })

  // Drive: não bloqueia criação do projeto
  void ensureProjectDriveFolder({
    organizationId: input.organizationId,
    projectId: row.id,
    projectName: row.name,
    clientId: input.clientId,
    actorUserId: input.userId,
  })

  return row
}

export async function moveProject(input: {
  organizationId: string
  userId: string
  projectId: string
  stageId: string
  position?: number
}) {
  const existing = await getProject(input.organizationId, input.projectId)
  if (!existing) return null

  const [stage] = await db
    .select()
    .from(stages)
    .where(
      and(eq(stages.id, input.stageId), eq(stages.organizationId, input.organizationId)),
    )
    .limit(1)
  if (!stage) throw new Error("Etapa inválida.")

  const [row] = await db
    .update(agencyProjects)
    .set({
      stageId: input.stageId,
      position: input.position ?? 0,
      updatedBy: input.userId,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(agencyProjects.id, input.projectId),
        eq(agencyProjects.organizationId, input.organizationId),
      ),
    )
    .returning()

  await logActivity({
    organizationId: input.organizationId,
    actorUserId: input.userId,
    entityType: "project",
    entityId: row.id,
    action: "stage_changed",
    summary: `Projeto movido para: ${stage.name}`,
    meta: {
      fromStageId: existing.project.stageId,
      toStageId: input.stageId,
    },
  })

  return row
}
