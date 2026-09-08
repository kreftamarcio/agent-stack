import { and, desc, eq, isNull } from "drizzle-orm"
import { db } from "@/lib/db"
import { agencyClients } from "@/lib/db/schema"
import { logActivity } from "@/lib/db/activity"
import { ensureClientDriveFolder } from "@/lib/drive/service"
import { slugify } from "@/lib/utils"
import type { ClientStatus } from "@/types/agency"

export async function listClients(organizationId: string) {
  return db
    .select()
    .from(agencyClients)
    .where(
      and(eq(agencyClients.organizationId, organizationId), isNull(agencyClients.deletedAt)),
    )
    .orderBy(desc(agencyClients.updatedAt))
}

export async function getClient(organizationId: string, clientId: string) {
  const [row] = await db
    .select()
    .from(agencyClients)
    .where(
      and(
        eq(agencyClients.id, clientId),
        eq(agencyClients.organizationId, organizationId),
        isNull(agencyClients.deletedAt),
      ),
    )
    .limit(1)
  return row ?? null
}

export async function createClient(input: {
  organizationId: string
  userId: string
  name: string
  email?: string
  phone?: string
  company?: string
  website?: string
  notes?: string
  status?: ClientStatus
}) {
  const base = slugify(input.name) || "cliente"
  let slug = base
  for (let i = 0; i < 20; i++) {
    const [hit] = await db
      .select({ id: agencyClients.id })
      .from(agencyClients)
      .where(
        and(eq(agencyClients.organizationId, input.organizationId), eq(agencyClients.slug, slug)),
      )
      .limit(1)
    if (!hit) break
    slug = `${base}-${i + 2}`
  }

  const [row] = await db
    .insert(agencyClients)
    .values({
      organizationId: input.organizationId,
      name: input.name.trim(),
      slug,
      email: input.email || null,
      phone: input.phone || null,
      company: input.company || null,
      website: input.website || null,
      notes: input.notes || null,
      status: input.status ?? "active",
      createdBy: input.userId,
      updatedBy: input.userId,
    })
    .returning()

  await logActivity({
    organizationId: input.organizationId,
    actorUserId: input.userId,
    entityType: "client",
    entityId: row.id,
    action: "created",
    summary: `Cliente criado: ${row.name}`,
  })

  // Drive: fire-and-forget — nunca bloqueia o CRM
  void ensureClientDriveFolder({
    organizationId: input.organizationId,
    clientId: row.id,
    clientName: row.name,
    actorUserId: input.userId,
  })

  return row
}

export async function softDeleteClient(input: {
  organizationId: string
  userId: string
  clientId: string
}) {
  const existing = await getClient(input.organizationId, input.clientId)
  if (!existing) return null

  const [row] = await db
    .update(agencyClients)
    .set({
      deletedAt: new Date(),
      updatedBy: input.userId,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(agencyClients.id, input.clientId),
        eq(agencyClients.organizationId, input.organizationId),
      ),
    )
    .returning()

  await logActivity({
    organizationId: input.organizationId,
    actorUserId: input.userId,
    entityType: "client",
    entityId: row.id,
    action: "deleted",
    summary: `Cliente arquivado: ${row.name}`,
  })

  return row
}
