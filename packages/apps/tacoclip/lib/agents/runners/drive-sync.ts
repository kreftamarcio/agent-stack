/**
 * Agente CEO / Drive Extract — acesso protegido ao Drive da TACO.
 * Tokens só via getValidAccessToken(organizationId); nunca expostos.
 */
import { getValidAccessToken } from "@/lib/drive/oauth"
import { syncDriveToSystem } from "@/lib/drive/sync"
import { withDebugLoop } from "../loop"
import type { AgentResult } from "../types"

export async function runDriveSyncAgent(input: {
  organizationId: string
  userId: string
  extractText?: boolean
  maxPages?: number
}): Promise<AgentResult> {
  const t0 = Date.now()

  // Gate: conta conectada + token válido (sem vazar token)
  const token = await getValidAccessToken(input.organizationId)
  if (!token.ok) {
    return {
      ok: false,
      agent: "drive_sync",
      durationMs: Date.now() - t0,
      error: `${token.error} — Conecte em /integracoes (admin). Tokens cifrados por org.`,
    }
  }

  try {
    const { value: report, attempts } = await withDebugLoop(
      async () =>
        syncDriveToSystem({
          organizationId: input.organizationId,
          userId: input.userId,
          extractText: input.extractText !== false,
          maxPages: input.maxPages ?? 25,
        }),
      {
        maxAttempts: 3,
        label: "drive_sync",
        isFatal: (e) => {
          const m = (e instanceof Error ? e.message : String(e)).toLowerCase()
          return m.includes("401") || m.includes("invalid_grant") || m.includes("reconnect")
        },
      },
    )

    const success = report.ok || report.filesSeen > 0
    if (!success) {
      return {
        ok: false,
        agent: "drive_sync",
        durationMs: Date.now() - t0,
        error: report.errors[0] ?? "sync Drive falhou",
        attempts,
      }
    }

    return {
      ok: true,
      agent: "drive_sync",
      durationMs: Date.now() - t0,
      data: {
        filesSeen: report.filesSeen,
        filesUpserted: report.filesUpserted,
        folders: report.folders,
        textExtracted: report.textExtracted,
        clientsCreated: report.clientsCreated,
        clientsLinked: report.clientsLinked,
        errors: report.errors.slice(0, 8),
        attempts,
        email: token.account.email,
        // NUNCA: accessToken
      },
      note: `${report.filesUpserted} arquivos · ${report.textExtracted} textos`,
      attempts,
    }
  } catch (e) {
    return {
      ok: false,
      agent: "drive_sync",
      durationMs: Date.now() - t0,
      error: e instanceof Error ? e.message : "drive_sync failed",
    }
  }
}
