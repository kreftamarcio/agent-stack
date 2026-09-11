/**
 * Google Drive service — Épico B
 *
 * Drive = fonte da verdade para arquivos.
 * Postgres guarda só driveFolderId + metadados.
 * Automação NUNCA trava o fluxo CRM (sem throw).
 */

import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { agencyClients, agencyProjects, googleAccounts } from "@/lib/db/schema"
import { logActivity } from "@/lib/db/activity"
import {
  CLIENT_SUBFOLDERS,
  PROJECT_SUBFOLDERS,
  type DriveEnsureResult,
} from "./types"
import {
  driveFeatureEnabled,
  getValidAccessToken,
} from "./oauth"
import {
  ensureFolder,
  ensureSubfolders,
  driveFolderUrl,
} from "./api"

/**
 * Garante pasta do cliente sob TACOCLIP / Clientes / {nome}.
 * Cria subpastas canônicas (Briefing, Produção, …, Projetos).
 */
export async function ensureClientDriveFolder(input: {
  organizationId: string
  clientId: string
  clientName: string
  actorUserId?: string
}): Promise<DriveEnsureResult> {
  if (!driveFeatureEnabled()) {
    return {
      ok: false,
      skipped: true,
      error:
        "Drive indisponível. Configure GOOGLE_CLIENT_ID/SECRET e DRIVE_ENABLED=true, depois reconecte em /integracoes.",
    }
  }

  try {
    const token = await getValidAccessToken(input.organizationId)
    if (!token.ok) {
      return { ok: false, skipped: true, error: token.error }
    }

    const { accessToken, account } = token

    // Root TACOCLIP
    let rootId = account.rootFolderId
    if (!rootId) {
      const root = await ensureFolder(accessToken, "TACOCLIP", null)
      rootId = root.id
      await db
        .update(googleAccounts)
        .set({ rootFolderId: rootId, updatedAt: new Date() })
        .where(eq(googleAccounts.id, account.id))
    }

    const clientes = await ensureFolder(accessToken, "Clientes", rootId)
    const clientFolder = await ensureFolder(
      accessToken,
      sanitizeFolderName(input.clientName),
      clientes.id,
    )
    await ensureSubfolders(accessToken, clientFolder.id, CLIENT_SUBFOLDERS)

    await db
      .update(agencyClients)
      .set({
        driveFolderId: clientFolder.id,
        updatedAt: new Date(),
        ...(input.actorUserId ? { updatedBy: input.actorUserId } : {}),
      })
      .where(eq(agencyClients.id, input.clientId))

    await logActivity({
      organizationId: input.organizationId,
      actorUserId: input.actorUserId,
      entityType: "file",
      entityId: input.clientId,
      action: "file_uploaded",
      summary: `Pasta Drive do cliente criada: ${input.clientName}`,
      meta: {
        phase: "B",
        clientId: input.clientId,
        folderId: clientFolder.id,
        url: driveFolderUrl(clientFolder.id),
      },
    })

    return { ok: true, folderId: clientFolder.id }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "erro desconhecido"
    console.error("[drive] ensureClientDriveFolder", msg)
    return { ok: false, error: msg }
  }
}

/**
 * Garante pasta do projeto sob Cliente / Projetos / {nome}.
 */
export async function ensureProjectDriveFolder(input: {
  organizationId: string
  projectId: string
  projectName: string
  clientId: string
  actorUserId?: string
}): Promise<DriveEnsureResult> {
  if (!driveFeatureEnabled()) {
    return {
      ok: false,
      skipped: true,
      error: "Drive desativado.",
    }
  }

  try {
    const token = await getValidAccessToken(input.organizationId)
    if (!token.ok) {
      return { ok: false, skipped: true, error: token.error }
    }

    const { accessToken } = token

    const [client] = await db
      .select({
        driveFolderId: agencyClients.driveFolderId,
        name: agencyClients.name,
      })
      .from(agencyClients)
      .where(eq(agencyClients.id, input.clientId))
      .limit(1)

    let clientFolderId = client?.driveFolderId ?? null

    // Se cliente sem pasta, cria primeiro
    if (!clientFolderId && client?.name) {
      const ensured = await ensureClientDriveFolder({
        organizationId: input.organizationId,
        clientId: input.clientId,
        clientName: client.name,
        actorUserId: input.actorUserId,
      })
      if (!ensured.ok) return ensured
      clientFolderId = ensured.folderId
    }

    if (!clientFolderId) {
      return {
        ok: false,
        skipped: true,
        error: "Cliente sem pasta Drive — criar pasta do cliente primeiro.",
      }
    }

    const projetos = await ensureFolder(accessToken, "Projetos", clientFolderId)
    const projectFolder = await ensureFolder(
      accessToken,
      sanitizeFolderName(input.projectName),
      projetos.id,
    )
    await ensureSubfolders(accessToken, projectFolder.id, PROJECT_SUBFOLDERS)

    await db
      .update(agencyProjects)
      .set({
        driveFolderId: projectFolder.id,
        updatedAt: new Date(),
        ...(input.actorUserId ? { updatedBy: input.actorUserId } : {}),
      })
      .where(eq(agencyProjects.id, input.projectId))

    await logActivity({
      organizationId: input.organizationId,
      actorUserId: input.actorUserId,
      entityType: "file",
      entityId: input.projectId,
      action: "file_uploaded",
      summary: `Pasta Drive do projeto criada: ${input.projectName}`,
      meta: {
        phase: "B",
        projectId: input.projectId,
        clientId: input.clientId,
        folderId: projectFolder.id,
        url: driveFolderUrl(projectFolder.id),
      },
    })

    return { ok: true, folderId: projectFolder.id }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "erro desconhecido"
    console.error("[drive] ensureProjectDriveFolder", msg)
    return { ok: false, error: msg }
  }
}

function sanitizeFolderName(name: string): string {
  return name
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120) || "Sem nome"
}
