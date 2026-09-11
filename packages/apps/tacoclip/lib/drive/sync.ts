/**
 * Sync completo: lista Drive da TACO → drive_files + clientes CRM.
 * Nunca trava o app — retorna relatório de erros parciais.
 */
import { and, eq, isNull } from "drizzle-orm"
import { db } from "@/lib/db"
import { agencyClients, driveFiles, googleAccounts } from "@/lib/db/schema"
import { logActivity } from "@/lib/db/activity"
import { slugify } from "@/lib/utils"
import { getValidAccessToken } from "./oauth"
import { extractFileText, listDriveFiles, type DriveFile } from "./api"

const FOLDER_MIME = "application/vnd.google-apps.folder"
const MAX_EXTRACT = 200 // docs com texto por ciclo (CEO: extrair o máximo)

export type DriveSyncReport = {
  ok: boolean
  filesSeen: number
  filesUpserted: number
  folders: number
  textExtracted: number
  clientsCreated: number
  clientsLinked: number
  errors: string[]
  durationMs: number
}

function buildParentMap(files: DriveFile[]): Map<string, DriveFile> {
  const byId = new Map(files.map((f) => [f.id, f]))
  return byId
}

function pathFor(
  file: DriveFile,
  byId: Map<string, DriveFile>,
  cache: Map<string, string>,
): string {
  if (cache.has(file.id)) return cache.get(file.id)!
  const parentId = file.parents?.[0]
  if (!parentId || !byId.has(parentId)) {
    const p = file.name
    cache.set(file.id, p)
    return p
  }
  const parent = byId.get(parentId)!
  const p = `${pathFor(parent, byId, cache)} / ${file.name}`
  cache.set(file.id, p)
  return p
}

/** Pasta de 1º nível sob "Clientes" ou pasta com nome de cliente no path. */
function guessClientFolderName(
  file: DriveFile,
  byId: Map<string, DriveFile>,
  path: string,
): string | null {
  const parts = path.split(" / ").map((s) => s.trim()).filter(Boolean)
  const clientesIdx = parts.findIndex(
    (p) => p.toLowerCase() === "clientes" || p.toLowerCase() === "clients",
  )
  if (clientesIdx >= 0 && parts[clientesIdx + 1]) {
    return parts[clientesIdx + 1]
  }
  // se o próprio item é pasta filha de Clientes
  if (file.mimeType === FOLDER_MIME && file.parents?.[0]) {
    const parent = byId.get(file.parents[0])
    if (parent && /^(clientes|clients)$/i.test(parent.name)) {
      return file.name
    }
  }
  return null
}

async function ensureClientFromName(input: {
  organizationId: string
  userId?: string
  name: string
  driveFolderId?: string
}): Promise<{ id: string; created: boolean }> {
  const name = input.name.trim().slice(0, 120)
  const [existing] = await db
    .select()
    .from(agencyClients)
    .where(
      and(
        eq(agencyClients.organizationId, input.organizationId),
        eq(agencyClients.name, name),
        isNull(agencyClients.deletedAt),
      ),
    )
    .limit(1)

  if (existing) {
    if (input.driveFolderId && !existing.driveFolderId) {
      await db
        .update(agencyClients)
        .set({
          driveFolderId: input.driveFolderId,
          updatedAt: new Date(),
        })
        .where(eq(agencyClients.id, existing.id))
    }
    return { id: existing.id, created: false }
  }

  const base = slugify(name) || "cliente"
  let slug = base
  for (let i = 0; i < 30; i++) {
    const trySlug = i === 0 ? base : `${base}-${i}`
    const [hit] = await db
      .select({ id: agencyClients.id })
      .from(agencyClients)
      .where(
        and(
          eq(agencyClients.organizationId, input.organizationId),
          eq(agencyClients.slug, trySlug),
        ),
      )
      .limit(1)
    if (!hit) {
      slug = trySlug
      break
    }
  }

  const [row] = await db
    .insert(agencyClients)
    .values({
      organizationId: input.organizationId,
      name,
      slug,
      status: "active",
      company: name,
      driveFolderId: input.driveFolderId ?? null,
      createdBy: input.userId ?? null,
      updatedBy: input.userId ?? null,
      notes: "Importado do Google Drive (sync TACO)",
    })
    .returning()

  return { id: row.id, created: true }
}

export async function syncDriveToSystem(input: {
  organizationId: string
  userId?: string
  extractText?: boolean
  maxPages?: number
}): Promise<DriveSyncReport> {
  const started = Date.now()
  const errors: string[] = []
  let filesUpserted = 0
  let textExtracted = 0
  let clientsCreated = 0
  let clientsLinked = 0
  let folders = 0

  const token = await getValidAccessToken(input.organizationId)
  if (!token.ok) {
    return {
      ok: false,
      filesSeen: 0,
      filesUpserted: 0,
      folders: 0,
      textExtracted: 0,
      clientsCreated: 0,
      clientsLinked: 0,
      errors: [token.error],
      durationMs: Date.now() - started,
    }
  }

  const { accessToken, account } = token
  let files: DriveFile[] = []
  try {
    files = await listDriveFiles(accessToken, {
      maxPages: input.maxPages ?? 25,
      pageSize: 100,
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : "list failed"
    return {
      ok: false,
      filesSeen: 0,
      filesUpserted: 0,
      folders: 0,
      textExtracted: 0,
      clientsCreated: 0,
      clientsLinked: 0,
      errors: [msg],
      durationMs: Date.now() - started,
    }
  }

  const byId = buildParentMap(files)
  const pathCache = new Map<string, string>()
  const clientNameToId = new Map<string, string>()

  // 1) Pastas → clientes
  for (const f of files) {
    if (f.mimeType !== FOLDER_MIME) continue
    folders++
    const path = pathFor(f, byId, pathCache)
    const clientName = guessClientFolderName(f, byId, path)
    if (!clientName) continue
    try {
      const ensured = await ensureClientFromName({
        organizationId: input.organizationId,
        userId: input.userId,
        name: clientName,
        driveFolderId: f.id,
      })
      clientNameToId.set(clientName.toLowerCase(), ensured.id)
      if (ensured.created) clientsCreated++
      else clientsLinked++
    } catch (e) {
      errors.push(
        `cliente ${clientName}: ${e instanceof Error ? e.message : "erro"}`,
      )
    }
  }

  // 2) Arquivos → drive_files (+ extract seletivo)
  let extractBudget = input.extractText === false ? 0 : MAX_EXTRACT

  for (const f of files) {
    if (f.trashed) continue
    const path = pathFor(f, byId, pathCache)
    const clientName = guessClientFolderName(f, byId, path)
    const clientId = clientName
      ? clientNameToId.get(clientName.toLowerCase()) ?? null
      : null

    let extracted: string | null = null
    if (
      extractBudget > 0 &&
      f.mimeType &&
      f.mimeType !== FOLDER_MIME
    ) {
      try {
        extracted = await extractFileText(accessToken, f)
        if (extracted) {
          extractBudget--
          textExtracted++
        }
      } catch {
        /* skip extract errors */
      }
    }

    try {
      const [existing] = await db
        .select({ id: driveFiles.id, extractedText: driveFiles.extractedText })
        .from(driveFiles)
        .where(
          and(
            eq(driveFiles.organizationId, input.organizationId),
            eq(driveFiles.driveFileId, f.id),
          ),
        )
        .limit(1)

      const base = {
        name: f.name,
        mimeType: f.mimeType ?? null,
        parentId: f.parents?.[0] ?? null,
        path,
        webViewLink: f.webViewLink ?? null,
        clientId,
        sizeBytes: f.size ? Number(f.size) : null,
        modifiedAt: f.modifiedTime ? new Date(f.modifiedTime) : null,
        syncedAt: new Date(),
        meta: {
          source: "drive_sync",
          rootFolderId: account.rootFolderId,
        },
      }

      if (existing) {
        await db
          .update(driveFiles)
          .set({
            ...base,
            extractedText: extracted ?? existing.extractedText,
          })
          .where(eq(driveFiles.id, existing.id))
      } else {
        await db.insert(driveFiles).values({
          organizationId: input.organizationId,
          driveFileId: f.id,
          extractedText: extracted,
          ...base,
        })
      }
      filesUpserted++
    } catch (e) {
      errors.push(
        `file ${f.name}: ${e instanceof Error ? e.message : "upsert fail"}`,
      )
    }
  }

  // root folder id se ainda vazio — tenta achar TACOCLIP
  if (!account.rootFolderId) {
    const taco = files.find(
      (f) =>
        f.mimeType === FOLDER_MIME &&
        /taco/i.test(f.name) &&
        (!f.parents?.length || f.parents.includes("root")),
    )
    if (taco) {
      await db
        .update(googleAccounts)
        .set({ rootFolderId: taco.id, updatedAt: new Date() })
        .where(eq(googleAccounts.id, account.id))
    }
  }

  await logActivity({
    organizationId: input.organizationId,
    actorUserId: input.userId,
    entityType: "organization",
    entityId: input.organizationId,
    action: "automation_ran",
    summary: `Drive sync: ${filesUpserted} arquivos, ${clientsCreated} clientes novos, ${textExtracted} textos`,
    meta: {
      filesSeen: files.length,
      filesUpserted,
      folders,
      textExtracted,
      clientsCreated,
      clientsLinked,
      errorCount: errors.length,
    },
  })

  return {
    ok: errors.length < files.length,
    filesSeen: files.length,
    filesUpserted,
    folders,
    textExtracted,
    clientsCreated,
    clientsLinked,
    errors: errors.slice(0, 20),
    durationMs: Date.now() - started,
  }
}
