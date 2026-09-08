/**
 * Contrato Google Drive — Especialista em Organização de Arquivos
 *
 * Fonte da verdade: Drive.
 * Postgres guarda apenas IDs e metadados leves.
 */

export type DriveFolderKind = "root_clientes" | "client" | "project"

export type DriveFolderSpec = {
  kind: DriveFolderKind
  /** Nome da pasta no Drive */
  name: string
  /** ID da pasta pai (null = root da conta conectada) */
  parentId: string | null
  /** IDs de negócio para mapear de volta */
  organizationId: string
  clientId?: string
  projectId?: string
}

/**
 * Estrutura canônica (governança TACO):
 *
 *   TACOCLIP /
 *     Clientes /
 *       {Nome do Cliente} /
 *         01-Briefing
 *         02-Producao
 *         03-Aprovados
 *         04-Publicados
 *         Projetos /
 *           {Nome do Projeto} /
 *             Assets
 *             Entregas
 *             Aprovacoes
 */
export const CLIENT_SUBFOLDERS = [
  "01-Briefing",
  "02-Producao",
  "03-Aprovados",
  "04-Publicados",
  "Projetos",
] as const

export const PROJECT_SUBFOLDERS = ["Assets", "Entregas", "Aprovacoes"] as const

export type DriveEnsureResult =
  | { ok: true; folderId: string }
  | { ok: false; error: string; skipped?: boolean }
