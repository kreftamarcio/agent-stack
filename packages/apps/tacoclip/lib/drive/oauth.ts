/**
 * Google OAuth2 para Drive (por organização) + proteções de segurança.
 * Tokens cifrados em repouso; nunca expostos ao client.
 */
import { createHmac, timingSafeEqual } from "crypto"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { googleAccounts, organizations } from "@/lib/db/schema"
import { decryptToken, encryptToken } from "./crypto"
import {
  getDriveSecurityConfig,
  isGoogleEmailAllowed,
  validateGrantedScopes,
} from "./security"

export { getDriveSecurityConfig } from "./security"

/**
 * Leitura dinâmica de env — evita inlining vazio no build Next/Turbopack
 * (deploy sem env no build não “congela” GOOGLE_* / DRIVE_* como undefined).
 */
function env(name: string): string | undefined {
  const v = process.env[name]
  if (v == null) return undefined
  const t = String(v).trim()
  return t.length ? t : undefined
}

/** @deprecated use getDriveSecurityConfig().scopesString */
export const DRIVE_SCOPES = getDriveSecurityConfig().scopesString

const TOKEN_URL = "https://oauth2.googleapis.com/token"
const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
const USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo"
const REVOKE_URL = "https://oauth2.googleapis.com/revoke"

export function driveOAuthConfigured(): boolean {
  return Boolean(env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET"))
}

export function driveFeatureEnabled(): boolean {
  const flag = (env("DRIVE_ENABLED") || "").toLowerCase()
  if (flag === "false" || flag === "0" || flag === "off") return false
  if (flag === "true" || flag === "1" || flag === "on") return true
  // Default: ligado se OAuth estiver configurado
  return driveOAuthConfigured()
}

export function getAppBaseUrl(): string {
  const redirect = env("GOOGLE_DRIVE_REDIRECT_URI")
  if (redirect) {
    try {
      const u = new URL(redirect)
      if (u.pathname.includes("/api/drive/callback")) {
        return u.origin
      }
    } catch {
      /* ignore */
    }
  }
  const better = env("BETTER_AUTH_URL")
  if (better) return better.replace(/\/$/, "")
  const pub = env("NEXT_PUBLIC_APP_URL")
  if (pub) return pub.replace(/\/$/, "")
  const prodUrl = env("VERCEL_PROJECT_PRODUCTION_URL")
  if (prodUrl) return `https://${prodUrl.replace(/\/$/, "")}`
  const vercelUrl = env("VERCEL_URL")
  if (vercelUrl) return `https://${vercelUrl.replace(/\/$/, "")}`
  return "http://127.0.0.1:3000"
}

export function getRedirectUri(): string {
  const redirect = env("GOOGLE_DRIVE_REDIRECT_URI")
  if (redirect?.includes("/api/drive/callback")) {
    return redirect
  }
  return `${getAppBaseUrl()}/api/drive/callback`
}

export function buildAuthUrl(state: string): string {
  const clientId = env("GOOGLE_CLIENT_ID")
  if (!clientId) throw new Error("GOOGLE_CLIENT_ID ausente")

  const cfg = getDriveSecurityConfig()
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri(),
    response_type: "code",
    scope: cfg.scopesString,
    access_type: "offline",
    // Sempre re-consent: evita escopos extras herdados
    prompt: "consent select_account",
    state,
    include_granted_scopes: "false",
  })
  // Força o seletor na conta TACO autorizada (não impede outro e-mail, mas reduz erro)
  if (cfg.loginHint) {
    params.set("login_hint", cfg.loginHint)
  }
  return `${AUTH_URL}?${params.toString()}`
}

type TokenResponse = {
  access_token: string
  refresh_token?: string
  expires_in: number
  scope?: string
  token_type?: string
}

export async function exchangeCode(code: string): Promise<TokenResponse> {
  const clientId = env("GOOGLE_CLIENT_ID")
  const clientSecret = env("GOOGLE_CLIENT_SECRET")
  if (!clientId || !clientSecret) {
    throw new Error("GOOGLE_CLIENT_ID/SECRET ausentes")
  }

  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: getRedirectUri(),
    grant_type: "authorization_code",
  })

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  })
  const json = (await res.json()) as TokenResponse & { error?: string }
  if (!res.ok || !json.access_token) {
    throw new Error(json.error || `token exchange HTTP ${res.status}`)
  }
  return json
}

export async function refreshAccessToken(
  refreshToken: string,
): Promise<TokenResponse> {
  const clientId = env("GOOGLE_CLIENT_ID")
  const clientSecret = env("GOOGLE_CLIENT_SECRET")
  if (!clientId || !clientSecret) {
    throw new Error("GOOGLE_CLIENT_ID/SECRET ausentes")
  }

  const body = new URLSearchParams({
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "refresh_token",
  })

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  })
  const json = (await res.json()) as TokenResponse & { error?: string }
  if (!res.ok || !json.access_token) {
    throw new Error(json.error || `refresh HTTP ${res.status}`)
  }
  return json
}

export async function fetchGoogleEmail(
  accessToken: string,
): Promise<string | null> {
  try {
    const res = await fetch(USERINFO_URL, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!res.ok) return null
    const json = (await res.json()) as { email?: string }
    return json.email ?? null
  } catch {
    return null
  }
}

/** Revoga token no Google (best-effort). */
export async function revokeGoogleToken(token: string): Promise<void> {
  try {
    await fetch(`${REVOKE_URL}?token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    })
  } catch {
    /* ignore */
  }
}

function storeAccessToken(plain: string): string {
  return encryptToken(plain)
}

function loadAccessToken(stored: string | null | undefined): string | null {
  if (!stored) return null
  try {
    return decryptToken(stored)
  } catch {
    // legado: plaintext
    return stored
  }
}

export async function upsertGoogleAccount(input: {
  organizationId: string
  userId: string
  accessToken: string
  refreshToken?: string
  expiresIn: number
  scopes?: string
  email?: string | null
  rootFolderId?: string | null
}) {
  const expiresAt = new Date(Date.now() + input.expiresIn * 1000)
  const [existing] = await db
    .select()
    .from(googleAccounts)
    .where(eq(googleAccounts.organizationId, input.organizationId))
    .limit(1)

  const refreshEnc = input.refreshToken
    ? encryptToken(input.refreshToken)
    : existing?.encryptedRefreshToken ?? null

  const accessEnc = storeAccessToken(input.accessToken)
  const scopes = input.scopes ?? getDriveSecurityConfig().scopesString

  if (existing) {
    const [row] = await db
      .update(googleAccounts)
      .set({
        userId: input.userId,
        email: input.email ?? existing.email,
        encryptedRefreshToken: refreshEnc,
        accessToken: accessEnc,
        expiresAt,
        scopes,
        rootFolderId: input.rootFolderId ?? existing.rootFolderId,
        updatedAt: new Date(),
      })
      .where(eq(googleAccounts.id, existing.id))
      .returning()
    return row
  }

  const [row] = await db
    .insert(googleAccounts)
    .values({
      organizationId: input.organizationId,
      userId: input.userId,
      email: input.email ?? null,
      encryptedRefreshToken: refreshEnc,
      accessToken: accessEnc,
      expiresAt,
      scopes,
      rootFolderId: input.rootFolderId ?? null,
    })
    .returning()
  return row
}

/**
 * Access token válido (refresh se necessário).
 * Uso exclusivo server-side / agentes — nunca retornar ao client.
 */
export async function getValidAccessToken(
  organizationId: string,
): Promise<
  | { ok: true; accessToken: string; account: typeof googleAccounts.$inferSelect }
  | { ok: false; error: string }
> {
  if (!driveFeatureEnabled()) {
    if (!driveOAuthConfigured()) {
      return {
        ok: false,
        error:
          "Credenciais Google ausentes (GOOGLE_CLIENT_ID/SECRET). Configure no Vercel Env e faça redeploy.",
      }
    }
    return {
      ok: false,
      error: "Drive desativado (DRIVE_ENABLED=false). Defina DRIVE_ENABLED=true.",
    }
  }

  const [account] = await db
    .select()
    .from(googleAccounts)
    .where(eq(googleAccounts.organizationId, organizationId))
    .limit(1)

  if (!account) {
    return { ok: false, error: "Nenhuma conta Google conectada." }
  }

  // FAIL CLOSED: conta conectada que saiu da allowlist → revoga e remove
  const emailLock = isGoogleEmailAllowed(account.email)
  if (!emailLock.ok) {
    try {
      await disconnectGoogleAccount(organizationId)
    } catch {
      /* best effort */
    }
    return {
      ok: false,
      error:
        emailLock.reason ||
        "Conta Google não autorizada — Drive desconectado por segurança.",
    }
  }

  const skewMs = 60_000
  const stillValid =
    account.accessToken &&
    account.expiresAt &&
    account.expiresAt.getTime() - skewMs > Date.now()

  if (stillValid && account.accessToken) {
    const plain = loadAccessToken(account.accessToken)
    if (plain) {
      return { ok: true, accessToken: plain, account }
    }
  }

  if (!account.encryptedRefreshToken) {
    return {
      ok: false,
      error: "Refresh token ausente — reconecte o Google Drive em /integracoes.",
    }
  }

  try {
    const refresh = decryptToken(account.encryptedRefreshToken)
    const tokens = await refreshAccessToken(refresh)

    // Revalida e-mail no token atual (defesa em profundidade)
    const liveEmail = await fetchGoogleEmail(tokens.access_token)
    if (liveEmail) {
      const liveOk = isGoogleEmailAllowed(liveEmail)
      if (!liveOk.ok) {
        await disconnectGoogleAccount(organizationId)
        return {
          ok: false,
          error:
            liveOk.reason ||
            "E-mail Google mudou e não é autorizado — Drive revogado.",
        }
      }
    }

    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000)
    const accessEnc = storeAccessToken(tokens.access_token)
    const [updated] = await db
      .update(googleAccounts)
      .set({
        accessToken: accessEnc,
        expiresAt,
        email: liveEmail ?? account.email,
        updatedAt: new Date(),
      })
      .where(eq(googleAccounts.id, account.id))
      .returning()

    return {
      ok: true,
      accessToken: tokens.access_token,
      account: updated ?? {
        ...account,
        accessToken: accessEnc,
        expiresAt,
      },
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "falha no refresh"
    return { ok: false, error: `OAuth refresh: ${msg}` }
  }
}

export async function disconnectGoogleAccount(organizationId: string) {
  const [account] = await db
    .select()
    .from(googleAccounts)
    .where(eq(googleAccounts.organizationId, organizationId))
    .limit(1)

  if (account) {
    // Revoga no Google (access ou refresh)
    const access = loadAccessToken(account.accessToken)
    if (access) await revokeGoogleToken(access)
    if (account.encryptedRefreshToken) {
      try {
        await revokeGoogleToken(decryptToken(account.encryptedRefreshToken))
      } catch {
        /* ignore */
      }
    }
    await db
      .delete(googleAccounts)
      .where(eq(googleAccounts.organizationId, organizationId))
  }

  // desliga feature flag na org
  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1)
  if (org) {
    const settings = { ...(org.settings ?? {}) }
    settings.features = { ...(settings.features ?? {}), drive: false }
    delete settings.driveConnectedEmail
    await db
      .update(organizations)
      .set({ settings, updatedAt: new Date() })
      .where(eq(organizations.id, organizationId))
  }
}

export async function getGoogleAccountStatus(organizationId: string) {
  const [account] = await db
    .select({
      id: googleAccounts.id,
      email: googleAccounts.email,
      rootFolderId: googleAccounts.rootFolderId,
      expiresAt: googleAccounts.expiresAt,
      updatedAt: googleAccounts.updatedAt,
      scopes: googleAccounts.scopes,
      hasRefresh: googleAccounts.encryptedRefreshToken,
      connectedBy: googleAccounts.userId,
    })
    .from(googleAccounts)
    .where(eq(googleAccounts.organizationId, organizationId))
    .limit(1)

  const scopeCheck = validateGrantedScopes(account?.scopes ?? null)
  const cfg = getDriveSecurityConfig()
  const emailOk = account?.email
    ? isGoogleEmailAllowed(account.email).ok
    : false

  return {
    configured: driveOAuthConfigured(),
    enabled: driveFeatureEnabled(),
    connected: Boolean(account?.hasRefresh || account?.id),
    email: account?.email ?? null,
    emailAllowed: account ? emailOk : null,
    rootFolderId: account?.rootFolderId ?? null,
    expiresAt: account?.expiresAt ?? null,
    scopes: account?.scopes ?? null,
    scopesOk: account ? scopeCheck.ok : false,
    scopesMissing: scopeCheck.missing,
    security: {
      mode: cfg.fullAccess ? ("full" as const) : ("minimal" as const),
      gmailEnabled: cfg.gmailEnabled,
      strictMode: cfg.strictMode,
      failClosed: cfg.failClosed,
      domainLock:
        cfg.allowedDomains.length > 0 || cfg.allowedEmails.length > 0,
      allowedDomains: cfg.allowedDomains,
      allowedEmailsCount: cfg.allowedEmails.length,
      membersCanSync: cfg.membersCanSync,
    },
    connectedByUserId: account?.connectedBy ?? null,
  }
}

/**
 * Valida e-mail + escopos após OAuth (callback).
 * Lança Error com mensagem segura para redirect.
 */
export function assertOAuthAcceptable(input: {
  email: string | null
  scopes?: string
}): void {
  const emailCheck = isGoogleEmailAllowed(input.email)
  if (!emailCheck.ok) {
    throw new Error(emailCheck.reason || "E-mail Google não permitido.")
  }
  const scopeCheck = validateGrantedScopes(input.scopes)
  if (!scopeCheck.ok) {
    throw new Error(
      `Escopos Google insuficientes. Faltando: ${scopeCheck.missing.join(", ")}. Reconecte aceitando todas as permissões.`,
    )
  }
}

function stateSecret() {
  return env("BETTER_AUTH_SECRET") || env("DRIVE_TOKEN_SECRET") || "dev"
}

export function signOAuthState(payload: string): string {
  return createHmac("sha256", stateSecret()).update(payload).digest("base64url")
}

export function buildSignedState(data: {
  orgId: string
  userId: string
}): string {
  const payload = Buffer.from(
    JSON.stringify({ ...data, ts: Date.now() }),
  ).toString("base64url")
  return `${payload}.${signOAuthState(payload)}`
}

export function verifyOAuthState(
  state: string,
): { orgId: string; userId: string } | null {
  const [payload, sig] = state.split(".")
  if (!payload || !sig) return null
  const expected = signOAuthState(payload)
  try {
    const a = Buffer.from(sig)
    const b = Buffer.from(expected)
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  } catch {
    return null
  }
  try {
    const json = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { orgId: string; userId: string; ts: number }
    // 10 min (mais curto = mais seguro)
    if (Date.now() - json.ts > 10 * 60 * 1000) return null
    if (!json.orgId || !json.userId) return null
    return { orgId: json.orgId, userId: json.userId }
  } catch {
    return null
  }
}
