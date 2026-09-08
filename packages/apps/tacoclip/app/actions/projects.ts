"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { AuthError, requireWrite } from "@/lib/org/session"
import * as projectsService from "@/lib/projects/service"
import { fail, ok } from "@/lib/utils"
import type { ActionResult } from "@/types/agency"

const createSchema = z.object({
  clientId: z.string().uuid(),
  stageId: z.string().uuid(),
  name: z.string().min(2).max(160),
  description: z.string().max(5000).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
})

const moveSchema = z.object({
  projectId: z.string().uuid(),
  stageId: z.string().uuid(),
  position: z.number().int().min(0).optional(),
})

export async function createProjectAction(
  raw: z.infer<typeof createSchema>,
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requireWrite()
    const data = createSchema.parse(raw)
    const row = await projectsService.createProject({
      organizationId: ctx.organizationId,
      userId: ctx.userId,
      clientId: data.clientId,
      stageId: data.stageId,
      name: data.name,
      description: data.description,
      priority: data.priority,
    })
    revalidatePath("/pipeline")
    revalidatePath("/projetos")
    revalidatePath(`/clientes/${data.clientId}`)
    return ok({ id: row.id })
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    if (e instanceof z.ZodError) return fail(e.issues[0]?.message ?? "Dados inválidos")
    if (e instanceof Error) return fail(e.message)
    return fail("Não foi possível criar o projeto.")
  }
}

export async function moveProjectAction(
  raw: z.infer<typeof moveSchema>,
): Promise<ActionResult> {
  try {
    const ctx = await requireWrite()
    const data = moveSchema.parse(raw)
    const row = await projectsService.moveProject({
      organizationId: ctx.organizationId,
      userId: ctx.userId,
      projectId: data.projectId,
      stageId: data.stageId,
      position: data.position,
    })
    if (!row) return fail("Projeto não encontrado.", "NOT_FOUND")
    revalidatePath("/pipeline")
    revalidatePath(`/projetos/${data.projectId}`)
    return ok(undefined as void)
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    if (e instanceof Error) return fail(e.message)
    return fail("Falha ao mover projeto.")
  }
}
