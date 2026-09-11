import { NextRequest, NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { memberships, organizations } from "@/lib/db/schema"
import {
  assertOAuthAcceptable,
  exchangeCode,
  fetchGoogleEmail,
  getAppBaseUrl,
  upsertGoogleAccount,
  verifyOAuthState,
} from "@/lib/drive/oauth"
import { ensureFolder } from "@/lib/drive/api"
import { logActivity } from "@/lib/db/activity"
import { syncDriveToSystem } from "@/lib/drive/sync"
import { hasMinRole, isRole } from "@/lib/auth/permissions"

export const dynamic = "force-dynamic"
/** Sync inicial pode ser longo — max da plataforma. */
export const maxDuration = 60

export async function GET(req: NextRequest) {
  const base = getAppBaseUrl()
  const url = req.nextUrl
  const err = url.searchParams.get("error")
  if (err) {
    return NextResponse.redirect(
      `${base}/integracoes?drive=error&msg=${encodeURIComponent(err)}`,
    )
  }

  const code = url.searchParams.get("code")
  const state = url.searchParams.get("state")
  if (!code || !state) {
    return NextResponse.redirect(
      `${base}/integracoes?drive=error&msg=${encodeURIComponent("code/state ausentes")}`,
    )
  }

  const parsed = verifyOAuthState(state)
  if (!parsed) {
    return NextResponse.redirect(
      `${base}/integracoes?drive=error&msg=${encodeURIComponent("state inválido ou expirado")}`,
    )
  }

  try {
    // Revalida membership: user ainda é admin da org do state?
    const [membership] = await db
      .select()
      .from(memberships)
      .where(
        and(
          eq(memberships.organizationId, parsed.orgId),
          eq(memberships.userId, parsed.userId),
        ),
      )
      .limit(1)

    if (!membership) {
      return NextResponse.redirect(
        `${base}/integracoes?drive=error&msg=${encodeURIComponent(
          "Usuário não pertence mais à organização. Login novamente.",
        )}`,
      )
    }

    const role = isRole(membership.role) ? membership.role : "viewer"
    if (!hasMinRole(role, "admin")) {
      return NextResponse.redirect(
        `${base}/integracoes?drive=error&msg=${encodeURIComponent(
          "Só admin/owner pode concluir a conexão do Drive.",
        )}`,
      )
    }

    const tokens = await exchangeCode(code)
    const email = await fetchGoogleEmail(tokens.access_token)

    // Proteção: domínio/e-mail + escopos
    assertOAuthAcceptable({ email, scopes: tokens.scope })

    let rootFolderId: string | null = null
    try {
      const root = await ensureFolder(tokens.access_token, "TACOCLIP", null)
      rootFolderId = root.id
      await ensureFolder(tokens.access_token, "Clientes", root.id)
    } catch (e) {
      console.error("[drive/callback] root folder", e)
    }

    await upsertGoogleAccount({
      organizationId: parsed.orgId,
      userId: parsed.userId,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresIn: tokens.expires_in,
      scopes: tokens.scope,
      email,
      rootFolderId,
    })

    // Liga feature drive na org + e-mail de auditoria
    const [org] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.id, parsed.orgId))
      .limit(1)
    if (org) {
      await db
        .update(organizations)
        .set({
          settings: {
            ...(org.settings ?? {}),
            features: {
              ...(org.settings?.features ?? {}),
              drive: true,
            },
            driveConnectedEmail: email ?? undefined,
          },
          updatedAt: new Date(),
        })
        .where(eq(organizations.id, parsed.orgId))
    }

    await logActivity({
      organizationId: parsed.orgId,
      actorUserId: parsed.userId,
      entityType: "organization",
      entityId: parsed.orgId,
      action: "updated",
      summary: `Google Drive conectado (protegido)${email ? `: ${email}` : ""}`,
      meta: {
        phase: "B",
        rootFolderId,
        scopes: tokens.scope,
        security: "domain+scope+rbac",
      },
    })

    // CEO: extrair o máximo possível logo após conectar
    let syncQs = "drive=connected&autosync=1"
    try {
      const report = await syncDriveToSystem({
        organizationId: parsed.orgId,
        userId: parsed.userId,
        extractText: true,
        maxPages: 40,
      })
      syncQs = `drive=connected&synced=1&files=${report.filesUpserted}&clients=${report.clientsCreated}&texts=${report.textExtracted}`
    } catch (e) {
      console.error("[drive/callback] auto-sync", e)
      syncQs = "drive=connected&autosync=1"
    }

    return NextResponse.redirect(`${base}/integracoes?${syncQs}`)
  } catch (e) {
    const msg = e instanceof Error ? e.message : "falha OAuth"
    console.error("[drive/callback]", msg)
    return NextResponse.redirect(
      `${base}/integracoes?drive=error&msg=${encodeURIComponent(msg)}`,
    )
  }
}
