"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { AuthError, requireWrite } from "@/lib/org/session"
import * as clientsService from "@/lib/clients/service"
import { fail, ok } from "@/lib/utils"
import type { ActionResult } from "@/types/agency"

const createSchema = z.object({
  name: z.string().min(2, "Nome muito curto").max(120),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(40).optional(),
  company: z.string().max(120).optional(),
  website: z.string().max(200).optional(),
  notes: z.string().max(5000).optional(),
  status: z.enum(["active", "paused", "churned", "lead"]).optional(),
})

export async function createClientAction(
  raw: z.infer<typeof createSchema>,
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requireWrite()
    const data = createSchema.parse(raw)
    const row = await clientsService.createClient({
      organizationId: ctx.organizationId,
      userId: ctx.userId,
      name: data.name,
      email: data.email || undefined,
      phone: data.phone,
      company: data.company,
      website: data.website,
      notes: data.notes,
      status: data.status,
    })
    revalidatePath("/clientes")
    revalidatePath("/pipeline")
    return ok({ id: row.id })
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    if (e instanceof z.ZodError) return fail(e.issues[0]?.message ?? "Dados inválidos")
    console.error(e)
    return fail("Não foi possível criar o cliente.")
  }
}

export async function deleteClientAction(clientId: string): Promise<ActionResult> {
  try {
    const ctx = await requireWrite()
    z.string().uuid().parse(clientId)
    const row = await clientsService.softDeleteClient({
      organizationId: ctx.organizationId,
      userId: ctx.userId,
      clientId,
    })
    if (!row) return fail("Cliente não encontrado.", "NOT_FOUND")
    revalidatePath("/clientes")
    revalidatePath(`/clientes/${clientId}`)
    return ok(undefined as void)
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    return fail("Falha ao arquivar cliente.")
  }
}
