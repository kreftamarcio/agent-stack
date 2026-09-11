import type { Role } from "@/types/agency"

const RANK: Record<Role, number> = {
  viewer: 1,
  member: 2,
  admin: 3,
  owner: 4,
}

export function isRole(value: string): value is Role {
  return value in RANK
}

export function hasMinRole(role: Role, min: Role): boolean {
  return RANK[role] >= RANK[min]
}

export const can = {
  read: () => true,
  write: (role: Role) => hasMinRole(role, "member"),
  manageSettings: (role: Role) => hasMinRole(role, "admin"),
  deleteOrg: (role: Role) => role === "owner",
  invite: (role: Role) => hasMinRole(role, "admin"),
  /** Conectar / desconectar Google Drive (Gmail da TACO). */
  manageDrive: (role: Role) => hasMinRole(role, "admin"),
  /** Sync pastas e extração (admin; member se org.settings.membersCanSyncDrive). */
  syncDrive: (role: Role, membersCanSync = false) =>
    hasMinRole(role, "admin") || (membersCanSync && hasMinRole(role, "member")),
  /** Ver índice drive_files no CRM. */
  readDriveIndex: (role: Role) => hasMinRole(role, "viewer"),
} as const
