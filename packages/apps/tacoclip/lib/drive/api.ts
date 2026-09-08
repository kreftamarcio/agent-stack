/**
 * Cliente REST do Google Drive v3.
 * Listagem, pastas, export de Docs/Sheets e download de texto.
 */

const DRIVE_FILES = "https://www.googleapis.com/drive/v3/files"

const DRIVE_API_ENABLE_URL =
  "https://console.cloud.google.com/apis/library/drive.googleapis.com?project=237479387457"

/** Mensagens legíveis para erros comuns da Drive API. */
export function formatDriveApiError(status: number, body: string, action: string): string {
  const t = body.slice(0, 400)
  if (
    status === 403 &&
    (t.includes("has not been used") ||
      t.includes("is disabled") ||
      t.includes("ACCESS_TOKEN_SCOPE_INSUFFICIENT") ||
      t.includes("drive.googleapis.com"))
  ) {
    if (t.includes("has not been used") || t.includes("is disabled")) {
      return (
        `Drive API desativada no projeto Google (237479387457). ` +
        `Ative em ${DRIVE_API_ENABLE_URL} e aguarde ~1 min. Depois atualize Integrações.`
      )
    }
    if (t.includes("ACCESS_TOKEN_SCOPE_INSUFFICIENT")) {
      return `Escopos insuficientes no token. Desconecte e reconecte o Drive (admin).`
    }
  }
  if (status === 401) {
    return `Token Drive expirado/inválido. Desconecte e reconecte o Google Drive.`
  }
  return `Drive ${action} HTTP ${status}: ${t.slice(0, 220)}`
}

export type DriveFile = {
  id: string
  name: string
  mimeType?: string
  webViewLink?: string
  parents?: string[]
  modifiedTime?: string
  size?: string
  trashed?: boolean
}

async function driveFetch(
  accessToken: string,
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const url = path.startsWith("http") ? path : `${DRIVE_FILES}${path}`
  return fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(init?.headers ?? {}),
    },
  })
}

/** Busca pasta por nome exato sob um parent (ou root). */
export async function findFolderByName(
  accessToken: string,
  name: string,
  parentId?: string | null,
): Promise<DriveFile | null> {
  const safe = name.replace(/'/g, "\\'")
  let q = `mimeType='application/vnd.google-apps.folder' and name='${safe}' and trashed=false`
  if (parentId) {
    q += ` and '${parentId}' in parents`
  } else {
    q += ` and 'root' in parents`
  }

  const params = new URLSearchParams({
    q,
    fields: "files(id,name,mimeType,webViewLink,parents,modifiedTime,size)",
    pageSize: "5",
    spaces: "drive",
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true",
  })

  const res = await driveFetch(accessToken, `?${params.toString()}`)
  if (!res.ok) {
    const t = await res.text()
    throw new Error(formatDriveApiError(res.status, t, "search"))
  }
  const json = (await res.json()) as { files?: DriveFile[] }
  return json.files?.[0] ?? null
}

export async function createFolder(
  accessToken: string,
  name: string,
  parentId?: string | null,
): Promise<DriveFile> {
  const body: Record<string, unknown> = {
    name,
    mimeType: "application/vnd.google-apps.folder",
  }
  if (parentId) body.parents = [parentId]

  const params = new URLSearchParams({
    fields: "id,name,mimeType,webViewLink,parents",
  })

  const res = await driveFetch(accessToken, `?${params.toString()}`, {
    method: "POST",
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const t = await res.text()
    throw new Error(formatDriveApiError(res.status, t, "create folder"))
  }
  return (await res.json()) as DriveFile
}

export async function ensureFolder(
  accessToken: string,
  name: string,
  parentId?: string | null,
): Promise<DriveFile> {
  const existing = await findFolderByName(accessToken, name, parentId)
  if (existing) return existing
  return createFolder(accessToken, name, parentId)
}

export async function ensureFolderTree(
  accessToken: string,
  names: readonly string[],
  parentId?: string | null,
): Promise<DriveFile[]> {
  const created: DriveFile[] = []
  let parent = parentId ?? null
  for (const name of names) {
    const folder = await ensureFolder(accessToken, name, parent)
    created.push(folder)
    parent = folder.id
  }
  return created
}

export async function ensureSubfolders(
  accessToken: string,
  parentId: string,
  names: readonly string[],
): Promise<void> {
  for (const name of names) {
    await ensureFolder(accessToken, name, parentId)
  }
}

export function driveFolderUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${folderId}`
}

const LIST_FIELDS =
  "nextPageToken,files(id,name,mimeType,webViewLink,parents,modifiedTime,size,trashed)"

/**
 * Lista arquivos (não lixeira). maxPages limita volume por sync.
 */
export async function listDriveFiles(
  accessToken: string,
  opts?: { maxPages?: number; pageSize?: number; q?: string },
): Promise<DriveFile[]> {
  const maxPages = opts?.maxPages ?? 20
  const pageSize = opts?.pageSize ?? 100
  const out: DriveFile[] = []
  let pageToken: string | undefined

  for (let page = 0; page < maxPages; page++) {
    const params = new URLSearchParams({
      pageSize: String(pageSize),
      fields: LIST_FIELDS,
      spaces: "drive",
      corpora: "user",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
      q: opts?.q ?? "trashed=false",
    })
    if (pageToken) params.set("pageToken", pageToken)

    const res = await driveFetch(accessToken, `?${params.toString()}`)
    if (!res.ok) {
      const t = await res.text()
      throw new Error(formatDriveApiError(res.status, t, "list"))
    }
    const json = (await res.json()) as {
      files?: DriveFile[]
      nextPageToken?: string
    }
    out.push(...(json.files ?? []))
    pageToken = json.nextPageToken
    if (!pageToken) break
  }
  return out
}

/** Export Google Docs / Sheets / Slides como texto. */
export async function exportGoogleDocText(
  accessToken: string,
  fileId: string,
  mimeType: string,
): Promise<string | null> {
  let exportMime = "text/plain"
  if (mimeType === "application/vnd.google-apps.spreadsheet") {
    exportMime = "text/csv"
  } else if (mimeType === "application/vnd.google-apps.presentation") {
    exportMime = "text/plain"
  } else if (mimeType === "application/vnd.google-apps.document") {
    exportMime = "text/plain"
  } else {
    return null
  }

  const url = `${DRIVE_FILES}/${encodeURIComponent(fileId)}/export?mimeType=${encodeURIComponent(exportMime)}`
  const res = await driveFetch(accessToken, url)
  if (!res.ok) return null
  const text = await res.text()
  return text.slice(0, 50_000)
}

/** Download texto de arquivos text/* / json / md / csv. */
export async function downloadTextFile(
  accessToken: string,
  fileId: string,
  mimeType?: string,
): Promise<string | null> {
  const mt = mimeType ?? ""
  const ok =
    mt.startsWith("text/") ||
    mt === "application/json" ||
    mt === "application/csv" ||
    mt.includes("markdown")
  if (!ok) return null

  const url = `${DRIVE_FILES}/${encodeURIComponent(fileId)}?alt=media`
  const res = await driveFetch(accessToken, url)
  if (!res.ok) return null
  const text = await res.text()
  return text.slice(0, 50_000)
}

export async function extractFileText(
  accessToken: string,
  file: DriveFile,
): Promise<string | null> {
  const mt = file.mimeType ?? ""
  if (mt.startsWith("application/vnd.google-apps.")) {
    if (mt === "application/vnd.google-apps.folder") return null
    return exportGoogleDocText(accessToken, file.id, mt)
  }
  return downloadTextFile(accessToken, file.id, mt)
}
