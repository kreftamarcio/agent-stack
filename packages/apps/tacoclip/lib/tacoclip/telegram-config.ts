/**
 * Configuração do Telegram por organização — guardada em `organizations.settings`
 * (jsonb, coluna JÁ EXISTENTE), não uma tabela nova.
 *
 * ── POR QUE ISTO EXISTE ──────────────────────────────────────────────────────
 * A configuração por env var da Vercel exige um ciclo de: colar → redeploy →
 * esperar (~1-2 min) → testar → se errado, repetir. Isso é o que consumiu boa
 * parte da tarde de 30/07/2026 tentando validar um único token. Guardando a
 * config no banco, a tela /configuracoes edita e testa NA HORA, sem redeploy.
 *
 * ── POR QUE NÃO É UMA TABELA NOVA ────────────────────────────────────────────
 * `organizations.settings` já guarda config estruturada por organização — o
 * Google Drive usa exatamente esse campo (lib/drive/oauth.ts:
 * `settings.features.drive`, `settings.driveConnectedEmail`). Reutilizo o
 * mesmo padrão de leitura-mescla-escrita em vez de propor schema novo para
 * um único par de campos.
 *
 * ── CRIPTOGRAFIA ─────────────────────────────────────────────────────────────
 * `encryptToken`/`decryptToken` são as MESMAS funções (AES-256-GCM) que já
 * protegem o refresh token do Google Drive em repouso. Não é um esquema novo.
 *
 * ── COMPATIBILIDADE COM O QUE JÁ EXISTE ──────────────────────────────────────
 * `getEffectiveTelegramCreds` prefere o banco; se a organização não tiver
 * nada salvo, cai para TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID do ambiente. Quem
 * já tiver configurado via Vercel continua funcionando sem mudar nada.
 */
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { organizations } from "@/lib/db/schema"
import { encryptToken, decryptToken } from "@/lib/drive/crypto"
import type { OrgSettings } from "@/types/agency"

type TelegramSettings = NonNullable<OrgSettings["telegram"]>

function readTelegram(settings: unknown): TelegramSettings {
  const s = (settings ?? {}) as OrgSettings
  return s.telegram ?? {}
}

export type TelegramConfigStatus = {
  configured: boolean
  chatId: string | null
  updatedAt: string | null
  /** true quando a organização não tem nada no banco mas há env var — informativo, não é o que será usado após qualquer save. */
  fallbackToEnv: boolean
}

/** Status seguro para a UI — o token cifrado NUNCA sai desta função, nem mascarado. */
export async function getTelegramConfigStatus(
  organizationId: string,
): Promise<TelegramConfigStatus> {
  const [org] = await db
    .select({ settings: organizations.settings })
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1)
  const tg = readTelegram(org?.settings)
  const temNoBanco = Boolean(tg.encryptedBotToken && tg.chatId)
  return {
    configured: temNoBanco,
    chatId: tg.chatId ?? null,
    updatedAt: tg.updatedAt ?? null,
    fallbackToEnv:
      !temNoBanco &&
      Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim()),
  }
}

/**
 * Credenciais para envio: banco primeiro, env var como fallback.
 * Uso exclusivo server-side (Server Action / rota) — nunca expor ao client.
 */
export async function getEffectiveTelegramCreds(organizationId: string): Promise<{
  token: string | null
  chatId: string | null
  source: "db" | "env" | "none"
}> {
  const [org] = await db
    .select({ settings: organizations.settings })
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1)
  const tg = readTelegram(org?.settings)

  if (tg.encryptedBotToken && tg.chatId) {
    try {
      return { token: decryptToken(tg.encryptedBotToken), chatId: tg.chatId, source: "db" }
    } catch {
      // Chave de cifra trocada ou payload corrompido — cai para env em vez
      // de quebrar o envio. Fica registrado no `source` para diagnóstico.
    }
  }

  const envToken = process.env.TELEGRAM_BOT_TOKEN?.trim() || null
  const envChatId = process.env.TELEGRAM_CHAT_ID?.trim() || null
  if (envToken && envChatId) return { token: envToken, chatId: envChatId, source: "env" }

  return { token: null, chatId: null, source: "none" }
}

/**
 * Salva a config. `botToken` vazio/ausente PRESERVA o token já salvo — assim
 * dá para trocar só o chat_id sem colar o token de novo, e o formulário nunca
 * precisa vir pré-preenchido com o segredo.
 */
export async function saveTelegramConfig(input: {
  organizationId: string
  userId: string
  botToken?: string | null
  chatId: string
}): Promise<void> {
  const chatId = input.chatId.trim()
  if (!chatId) throw new Error("chat_id não pode ser vazio")

  const [org] = await db
    .select({ settings: organizations.settings })
    .from(organizations)
    .where(eq(organizations.id, input.organizationId))
    .limit(1)
  const current = readTelegram(org?.settings)

  const trimmedToken = input.botToken?.trim()
  const encryptedBotToken = trimmedToken ? encryptToken(trimmedToken) : (current.encryptedBotToken ?? null)

  if (!encryptedBotToken) {
    throw new Error("Nenhum token salvo ainda — cole o token do bot pelo menos uma vez.")
  }

  const settings: OrgSettings = { ...((org?.settings as OrgSettings) ?? {}) }
  settings.telegram = {
    encryptedBotToken,
    chatId,
    updatedAt: new Date().toISOString(),
    updatedBy: input.userId,
  }

  await db
    .update(organizations)
    .set({ settings, updatedAt: new Date() })
    .where(eq(organizations.id, input.organizationId))
}

/** Remove a config do Telegram, preservando o resto de `settings`. */
export async function clearTelegramConfig(organizationId: string): Promise<void> {
  const [org] = await db
    .select({ settings: organizations.settings })
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1)
  const settings: OrgSettings = { ...((org?.settings as OrgSettings) ?? {}) }
  delete settings.telegram
  await db
    .update(organizations)
    .set({ settings, updatedAt: new Date() })
    .where(eq(organizations.id, organizationId))
}
