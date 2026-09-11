"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import {
  AuthError,
  requireDriveAdmin,
  requireDriveSync,
  requireOrg,
} from "@/lib/org/session"
import {
  disconnectGoogleAccount,
  getGoogleAccountStatus,
} from "@/lib/drive/oauth"
import {
  ensureClientDriveFolder,
  ensureProjectDriveFolder,
} from "@/lib/drive/service"
import { syncDriveToSystem } from "@/lib/drive/sync"
import { fail, ok } from "@/lib/utils"
import type { ActionResult } from "@/types/agency"
import type { DriveSyncReport } from "@/lib/drive/sync"
import { logActivity } from "@/lib/db/activity"

export async function getDriveStatusAction() {
  try {
    const ctx = await requireOrg()
    const status = await getGoogleAccountStatus(ctx.organizationId)
    // Nunca devolver tokens — status já é seguro
    return ok(status)
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    return fail("Falha ao obter status do Drive.")
  }
}

export async function disconnectDriveAction(): Promise<ActionResult<{ ok: true }>> {
  try {
    const ctx = await requireDriveAdmin()
    await disconnectGoogleAccount(ctx.organizationId)
    await logActivity({
      organizationId: ctx.organizationId,
      actorUserId: ctx.userId,
      entityType: "organization",
      entityId: ctx.organizationId,
      action: "updated",
      summary: "Google Drive desconectado (tokens revogados)",
      meta: { phase: "B", security: "revoke" },
    })
    revalidatePath("/integracoes")
    revalidatePath("/clientes")
    return ok({ ok: true as const })
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    return fail("Falha ao desconectar Drive.")
  }
}

const ensureClientSchema = z.object({
  clientId: z.string().min(1),
  clientName: z.string().min(1).max(200),
})

export async function ensureClientFolderAction(
  raw: z.infer<typeof ensureClientSchema>,
) {
  try {
    // Pastas no Drive = dados sensíveis → admin em strict (requireDriveSync)
    const ctx = await requireDriveSync()
    const data = ensureClientSchema.parse(raw)
    const result = await ensureClientDriveFolder({
      organizationId: ctx.organizationId,
      clientId: data.clientId,
      clientName: data.clientName,
      actorUserId: ctx.userId,
    })
    revalidatePath("/clientes")
    revalidatePath(`/clientes/${data.clientId}`)
    revalidatePath("/integracoes")
    if (!result.ok) {
      return fail(result.error, result.skipped ? "skipped" : "error")
    }
    return ok({ folderId: result.folderId })
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    if (e instanceof z.ZodError) {
      return fail(e.issues[0]?.message ?? "Dados inválidos")
    }
    return fail("Falha ao criar pasta do cliente no Drive.")
  }
}

const ensureProjectSchema = z.object({
  projectId: z.string().min(1),
  projectName: z.string().min(1).max(200),
  clientId: z.string().min(1),
})

export async function ensureProjectFolderAction(
  raw: z.infer<typeof ensureProjectSchema>,
) {
  try {
    const ctx = await requireDriveSync()
    const data = ensureProjectSchema.parse(raw)
    const result = await ensureProjectDriveFolder({
      organizationId: ctx.organizationId,
      projectId: data.projectId,
      projectName: data.projectName,
      clientId: data.clientId,
      actorUserId: ctx.userId,
    })
    revalidatePath("/projetos")
    revalidatePath(`/projetos/${data.projectId}`)
    revalidatePath("/integracoes")
    if (!result.ok) {
      return fail(result.error, result.skipped ? "skipped" : "error")
    }
    return ok({ folderId: result.folderId })
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    if (e instanceof z.ZodError) {
      return fail(e.issues[0]?.message ?? "Dados inválidos")
    }
    return fail("Falha ao criar pasta do projeto no Drive.")
  }
}

export async function syncDriveAction(
  opts?: { extractText?: boolean },
): Promise<ActionResult<{ report: DriveSyncReport }>> {
  try {
    const ctx = await requireDriveSync()
    const report = await syncDriveToSystem({
      organizationId: ctx.organizationId,
      userId: ctx.userId,
      extractText: opts?.extractText !== false,
      maxPages: 30,
    })
    await logActivity({
      organizationId: ctx.organizationId,
      actorUserId: ctx.userId,
      entityType: "organization",
      entityId: ctx.organizationId,
      action: "automation_ran",
      summary: `Sync Drive: ${report.filesUpserted} arquivos · ${report.clientsCreated} clientes`,
      meta: {
        phase: "B",
        filesSeen: report.filesSeen,
        filesUpserted: report.filesUpserted,
        textExtracted: report.textExtracted,
        errors: report.errors.slice(0, 5),
      },
    })
    revalidatePath("/integracoes")
    revalidatePath("/clientes")
    revalidatePath("/leads")
    if (!report.ok && report.filesSeen === 0) {
      return fail(report.errors[0] ?? "Sync falhou")
    }
    return ok({ report })
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    console.error(e)
    return fail("Falha no sync do Google Drive.")
  }
}
