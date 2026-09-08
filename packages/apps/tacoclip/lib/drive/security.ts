/**
 * Proteção Google Drive / conta Google (Gmail) da TACO — modo restrito.
 *
 * Princípios (dados sensíveis):
 * - FAIL CLOSED em produção: só e-mails na allowlist
 * - Tokens NUNCA vão para o browser
 * - Conectar / desconectar / sync = admin|owner
 * - Escopos mínimos; full drive e Gmail OFF por padrão
 * - Isolamento por organizationId
 * - getValidAccessToken revalida e-mail a cada uso
 */

import type { Role } from "@/types/agency"
import { hasMinRole } from "@/lib/auth/permissions"

/** Conta Google oficial da TACO (default se env vazio em produção). */
export const TACO_DRIVE_DEFAULT_EMAIL = "tacoassessoria@gmail.com"

/** Escopos mínimos (ler + pastas do app). Nunca use full sem flag explícita. */
export const DRIVE_SCOPES_MINIMAL = [
  "https://www.googleapis.com/auth/drive.readonly",
  "https://www.googleapis.com/auth/drive.file",
  "https://www.googleapis.com/auth/userinfo.email",
] as const

/** Acesso total ao Drive — só com DRIVE_FULL_ACCESS=true (desaconselhado). */
export const DRIVE_SCOPES_FULL = [
  "https://www.googleapis.com/auth/drive",
  "https://www.googleapis.com/auth/userinfo.email",
] as const

export const GMAIL_SCOPES_OPTIONAL = [
  "https://www.googleapis.com/auth/gmail.readonly",
] as const

export type DriveSecurityConfig = {
  strictMode: boolean
  fullAccess: boolean
  gmailEnabled: boolean
  membersCanSync: boolean
  allowedDomains: string[]
  allowedEmails: string[]
  /** E-mail sugerido no seletor Google (login_hint). */
  loginHint: string | null
  scopes: string[]
  scopesString: string
  failClosed: boolean
}

function env(name: string): string | undefined {
  const v = process.env[name]
  if (v == null) return undefined
  const t = String(v).trim()
  return t.length ? t : undefined
}

function parseList(raw: string | undefined): string[] {
  return (raw || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
}

/** Produção Vercel / NODE_ENV=production → restrição máxima por padrão. */
export function isProductionRuntime(): boolean {
  return (
    env("VERCEL_ENV") === "production" ||
    process.env.NODE_ENV === "production" ||
    env("DRIVE_STRICT_MODE") === "true"
  )
}

/**
 * Modo estrito: fail-closed, só admin sincroniza, login_hint forçado.
 * Desliga só com DRIVE_STRICT_MODE=false (não use em produção com dados reais).
 */
export function isDriveStrictMode(): boolean {
  const flag = (env("DRIVE_STRICT_MODE") || "").toLowerCase()
  if (flag === "false" || flag === "0" || flag === "off") return false
  if (flag === "true" || flag === "1" || flag === "on") return true
  return isProductionRuntime()
}

export function getDriveSecurityConfig(): DriveSecurityConfig {
  const strictMode = isDriveStrictMode()
  const fullAccess = (env("DRIVE_FULL_ACCESS") || "").toLowerCase() === "true"
  const gmailEnabled =
    (env("GOOGLE_GMAIL_ENABLED") || "").toLowerCase() === "true"
  // Em strict, members NUNCA sincronizam (mesmo se org settings disser o contrário)
  const membersCanSync =
    !strictMode &&
    (env("DRIVE_MEMBERS_CAN_SYNC") || "").toLowerCase() === "true"

  let allowedDomains = parseList(env("DRIVE_ALLOWED_DOMAINS"))
  let allowedEmails = parseList(env("DRIVE_ALLOWED_EMAILS"))

  // FAIL CLOSED em strict: se ninguém configurou allowlist, trava na conta TACO
  if (strictMode && allowedEmails.length === 0 && allowedDomains.length === 0) {
    allowedEmails = [TACO_DRIVE_DEFAULT_EMAIL]
  }

  const loginHint =
    allowedEmails[0] ||
    (strictMode ? TACO_DRIVE_DEFAULT_EMAIL : null)

  const scopes: string[] = fullAccess
    ? [...DRIVE_SCOPES_FULL]
    : [...DRIVE_SCOPES_MINIMAL]

  if (gmailEnabled) {
    for (const s of GMAIL_SCOPES_OPTIONAL) {
      if (!scopes.includes(s)) scopes.push(s)
    }
  }

  return {
    strictMode,
    fullAccess,
    gmailEnabled,
    membersCanSync,
    allowedDomains,
    allowedEmails,
    loginHint,
    scopes,
    scopesString: scopes.join(" "),
    failClosed: strictMode,
  }
}

export function requiredScopes(): string[] {
  return getDriveSecurityConfig().scopes.filter((s) =>
    s.includes("googleapis.com"),
  )
}

export function parseGrantedScopes(scopeHeader?: string | null): Set<string> {
  if (!scopeHeader) return new Set()
  return new Set(
    scopeHeader
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean),
  )
}

export function validateGrantedScopes(granted: string | undefined | null): {
  ok: boolean
  missing: string[]
  granted: string[]
} {
  const set = parseGrantedScopes(granted)
  const list = [...set]
  const cfg = getDriveSecurityConfig()

  if (cfg.fullAccess) {
    const hasFull =
      set.has("https://www.googleapis.com/auth/drive") ||
      set.has("https://www.googleapis.com/auth/drive.readonly")
    return {
      ok: hasFull,
      missing: hasFull ? [] : ["https://www.googleapis.com/auth/drive"],
      granted: list,
    }
  }

  const hasRead =
    set.has("https://www.googleapis.com/auth/drive.readonly") ||
    set.has("https://www.googleapis.com/auth/drive")
  const hasFile =
    set.has("https://www.googleapis.com/auth/drive.file") ||
    set.has("https://www.googleapis.com/auth/drive")

  const missing: string[] = []
  if (!hasRead) missing.push("https://www.googleapis.com/auth/drive.readonly")
  if (!hasFile) missing.push("https://www.googleapis.com/auth/drive.file")

  return { ok: missing.length === 0, missing, granted: list }
}

/**
 * Só contas Google na allowlist.
 * Strict / produção: fail closed (sem lista aberta).
 * Dev sem strict e sem lista: permite (só local).
 */
export function isGoogleEmailAllowed(email: string | null | undefined): {
  ok: boolean
  reason?: string
} {
  if (!email) {
    return { ok: false, reason: "E-mail Google não retornado pelo OAuth." }
  }
  const cfg = getDriveSecurityConfig()
  const e = email.trim().toLowerCase()

  if (cfg.allowedEmails.length === 0 && cfg.allowedDomains.length === 0) {
    if (cfg.failClosed) {
      return {
        ok: false,
        reason:
          "Drive bloqueado: configure DRIVE_ALLOWED_EMAILS (ex.: tacoassessoria@gmail.com).",
      }
    }
    return { ok: true }
  }

  if (cfg.allowedEmails.includes(e)) return { ok: true }

  const domain = e.includes("@") ? e.split("@")[1]! : ""
  if (domain && cfg.allowedDomains.includes(domain)) return { ok: true }

  return {
    ok: false,
    reason: `Conta ${email} BLOQUEADA. Só e-mails autorizados da TACO podem conectar o Drive (${cfg.allowedEmails.join(", ") || cfg.allowedDomains.join(", ")}).`,
  }
}

/** Conectar / desconectar / reautorizar Drive. */
export function canManageDrive(role: Role): boolean {
  return hasMinRole(role, "admin")
}

/**
 * Sync + pastas.
 * Em strictMode: SOMENTE admin/owner (ignora membersCanSync).
 */
export function canSyncDrive(
  role: Role,
  opts?: { membersCanSync?: boolean },
): boolean {
  if (hasMinRole(role, "admin")) return true
  if (isDriveStrictMode()) return false
  if (opts?.membersCanSync && hasMinRole(role, "member")) return true
  return false
}

/** Ler metadados indexados (drive_files) no app. */
export function canReadDriveIndex(role: Role): boolean {
  return hasMinRole(role, "viewer")
}

export function redactToken(token: string | null | undefined): string {
  if (!token) return "(vazio)"
  if (token.length < 12) return "***"
  return `${token.slice(0, 4)}…${token.slice(-4)} (len=${token.length})`
}

/** Allowlist de login no app (opcional). Vazio = só limite MAX_USERS. */
export function isAppLoginEmailAllowed(email: string | null | undefined): {
  ok: boolean
  reason?: string
} {
  const list = parseList(process.env.AUTH_ALLOWED_EMAILS)
  if (list.length === 0) return { ok: true }
  if (!email) return { ok: false, reason: "E-mail de login ausente." }
  const e = email.trim().toLowerCase()
  if (list.includes(e)) return { ok: true }
  return {
    ok: false,
    reason: "Login restrito: este e-mail não está em AUTH_ALLOWED_EMAILS.",
  }
}

export function securitySummaryForUi() {
  const cfg = getDriveSecurityConfig()
  return {
    strictMode: cfg.strictMode,
    failClosed: cfg.failClosed,
    fullAccess: cfg.fullAccess,
    gmailEnabled: cfg.gmailEnabled,
    membersCanSync: cfg.membersCanSync,
    allowedDomains: cfg.allowedDomains,
    allowedEmails: cfg.allowedEmails.map((e) => {
      const [u, d] = e.split("@")
      return u && d ? `${u[0]}***@${d}` : "***"
    }),
    allowedEmailsCount: cfg.allowedEmails.length,
    scopes: cfg.scopes,
    mode: cfg.fullAccess ? ("full" as const) : ("minimal" as const),
    loginHint: cfg.loginHint
      ? `${cfg.loginHint[0]}***@${cfg.loginHint.split("@")[1] || ""}`
      : null,
  }
}
