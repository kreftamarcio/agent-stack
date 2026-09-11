import { headers } from "next/headers"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { memberships, organizations, user } from "@/lib/db/schema"
import { ensureDefaultStages } from "@/lib/db/seed-stages"
import { can, isRole } from "@/lib/auth/permissions"
import {
  isAppLoginEmailAllowed,
  isDriveStrictMode,
} from "@/lib/drive/security"
import { slugify } from "@/lib/utils"
import type { Role } from "@/types/agency"

export class AuthError extends Error {
  code: string
  constructor(message: string, code = "UNAUTHORIZED") {
    super(message)
    this.code = code
  }
}

export type OrgContext = {
  userId: string
  organizationId: string
  role: Role
  name?: string | null
  email?: string | null
}

/**
 * Sessão Better Auth + organização (bootstrap no primeiro acesso ao módulo Agência).
 * Não altera login/clipping existentes.
 */
export async function requireOrg(): Promise<OrgContext> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new AuthError("Não autorizado", "UNAUTHORIZED")

  // Allowlist opcional de login do app (AUTH_ALLOWED_EMAILS)
  const loginOk = isAppLoginEmailAllowed(session.user.email)
  if (!loginOk.ok) {
    throw new AuthError(
      loginOk.reason || "E-mail não autorizado neste app.",
      "FORBIDDEN",
    )
  }

  const userId = session.user.id
  const [membership] = await db
    .select()
    .from(memberships)
    .where(eq(memberships.userId, userId))
    .limit(1)

  if (membership) {
    return {
      userId,
      organizationId: membership.organizationId,
      role: isRole(membership.role) ? membership.role : "member",
      name: session.user.name,
      email: session.user.email,
    }
  }

  // Bootstrap não destrutivo: cria org pessoal da agência + pipeline padrão
  const [dbUser] = await db.select().from(user).where(eq(user.id, userId)).limit(1)
  const baseName = dbUser?.name?.trim() || dbUser?.email?.split("@")[0] || "Agência TACO"
  let slug = slugify(baseName) || "agencia-taco"
  const [slugHit] = await db
    .select({ id: organizations.id })
    .from(organizations)
    .where(eq(organizations.slug, slug))
    .limit(1)
  if (slugHit) slug = `${slug}-${userId.slice(0, 8)}`

  const [org] = await db
    .insert(organizations)
    .values({
      name: baseName,
      slug,
      settings: {
        features: { drive: false, email: false, automations: false, whatsapp: false },
        membersCanTriggerAutomations: true,
      },
    })
    .returning()

  await db.insert(memberships).values({
    organizationId: org.id,
    userId,
    role: "owner",
  })
  await ensureDefaultStages(org.id)

  return {
    userId,
    organizationId: org.id,
    role: "owner",
    name: session.user.name,
    email: session.user.email,
  }
}

export async function requireWrite(): Promise<OrgContext> {
  const ctx = await requireOrg()
  if (!can.write(ctx.role)) {
    throw new AuthError("Sem permissão para editar.", "FORBIDDEN")
  }
  return ctx
}

/** Conectar/desconectar Google Drive — só admin/owner. */
export async function requireDriveAdmin(): Promise<OrgContext> {
  const ctx = await requireOrg()
  if (!can.manageDrive(ctx.role)) {
    throw new AuthError(
      "Só admin/owner pode conectar ou desconectar o Google Drive da TACO.",
      "FORBIDDEN",
    )
  }
  return ctx
}

/**
 * Sync Drive / agentes de extração.
 * Modo estrito (produção): SOMENTE admin/owner.
 * Fora do strict: admin; member se org.settings.membersCanSyncDrive === true.
 */
export async function requireDriveSync(): Promise<OrgContext> {
  const ctx = await requireOrg()
  if (isDriveStrictMode()) {
    if (!can.manageDrive(ctx.role)) {
      throw new AuthError(
        "Modo restrito: só admin/owner pode sincronizar o Drive (dados sensíveis).",
        "FORBIDDEN",
      )
    }
    return ctx
  }
  const [org] = await db
    .select({ settings: organizations.settings })
    .from(organizations)
    .where(eq(organizations.id, ctx.organizationId))
    .limit(1)
  const membersCanSync = org?.settings?.membersCanSyncDrive === true
  if (!can.syncDrive(ctx.role, membersCanSync)) {
    throw new AuthError(
      "Sem permissão para sincronizar o Drive. Peça a um admin.",
      "FORBIDDEN",
    )
  }
  return ctx
}

/** Mantém compat com clipping: só userId. */
export async function getUserId(): Promise<string> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new AuthError("Não autorizado", "UNAUTHORIZED")
  return session.user.id
}
