import { NextResponse } from "next/server"
import { AuthError, requireDriveAdmin } from "@/lib/org/session"
import {
  buildAuthUrl,
  buildSignedState,
  driveOAuthConfigured,
  getAppBaseUrl,
} from "@/lib/drive/oauth"

export const dynamic = "force-dynamic"

/**
 * Inicia OAuth Google Drive.
 * Proteção: só admin/owner; state assinado; escopos da security config.
 */
export async function GET() {
  const base = getAppBaseUrl()
  try {
    if (!driveOAuthConfigured()) {
      return NextResponse.redirect(
        `${base}/integracoes?drive=error&msg=${encodeURIComponent(
          "Falta configurar GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET (Vercel Env ou .env.local).",
        )}`,
      )
    }

    const ctx = await requireDriveAdmin()
    const state = buildSignedState({
      orgId: ctx.organizationId,
      userId: ctx.userId,
    })
    const url = buildAuthUrl(state)
    return NextResponse.redirect(url)
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Não autenticado"
    const code = e instanceof AuthError ? e.code : ""
    if (
      code === "UNAUTHORIZED" ||
      msg.toLowerCase().includes("autoriz") ||
      msg.toLowerCase().includes("unauth") ||
      msg.toLowerCase().includes("login")
    ) {
      return NextResponse.redirect(
        `${base}/sign-in?next=${encodeURIComponent("/api/drive/auth")}`,
      )
    }
    return NextResponse.redirect(
      `${base}/integracoes?drive=error&msg=${encodeURIComponent(msg)}`,
    )
  }
}
