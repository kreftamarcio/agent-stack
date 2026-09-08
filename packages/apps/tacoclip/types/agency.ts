/** Tipos do módulo Agência (Épico A) — multi-tenant CRM. */

export type Role = "owner" | "admin" | "member" | "viewer"

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string }

export type ClientStatus = "active" | "paused" | "churned" | "lead"

export type ProjectPriority = "low" | "medium" | "high" | "urgent"

export type ActivityEntityType =
  | "organization"
  | "client"
  | "project"
  | "stage"
  | "automation"
  | "email"
  | "file"

export type ActivityAction =
  | "created"
  | "updated"
  | "deleted"
  | "restored"
  | "moved"
  | "stage_changed"
  | "email_sent"
  | "file_uploaded"
  | "automation_ran"
  | "automation_failed"
  | "member_invited"
  | "member_removed"

export type OrgSettings = {
  membersCanTriggerAutomations?: boolean
  /** Se true, members (não só admin) podem rodar sync Drive / agentes extract. */
  membersCanSyncDrive?: boolean
  defaultPipelineName?: string
  features?: {
    drive?: boolean
    email?: boolean
    automations?: boolean
    whatsapp?: boolean
  }
  /** E-mail Google autorizado na última conexão (auditoria). */
  driveConnectedEmail?: string
  /**
   * Canal de alertas reputacionais (Seção 29 do prompt TacoClip v3).
   * Token cifrado (AES-256-GCM, mesma rotina do refresh token do Drive) —
   * NUNCA guardar em texto puro nem devolver ao client.
   */
  telegram?: {
    encryptedBotToken?: string | null
    chatId?: string | null
    updatedAt?: string
    updatedBy?: string | null
  }
}
