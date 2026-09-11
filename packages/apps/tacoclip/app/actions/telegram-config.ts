"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { AuthError, requireOrg } from "@/lib/org/session"
import { can } from "@/lib/auth/permissions"
import {
  saveTelegramConfig,
  clearTelegramConfig,
  getEffectiveTelegramCreds,
} from "@/lib/tacoclip/telegram-config"
import { sendTelegram } from "@/lib/tacoclip/telegram"
import { fail, ok } from "@/lib/utils"
import type { ActionResult } from "@/types/agency"

const salvarSchema = z.object({
  botToken: z.string().trim().min(1).optional(),
  chatId: z.string().trim().min(1, "Chat ID é obrigatório."),
})

/** Mesmo nível de permissão do Google Drive (lib/auth/permissions.ts:
 * manageDrive) — credencial de canal de alerta é dado sensível de conta. */
async function requireManageSettings() {
  const ctx = await requireOrg()
  if (!can.manageSettings(ctx.role)) {
    throw new AuthError("Só admin/owner pode configurar o Telegram.", "FORBIDDEN")
  }
  return ctx
}

export async function salvarTelegramAction(
  raw: z.infer<typeof salvarSchema>,
): Promise<ActionResult<void>> {
  try {
    const ctx = await requireManageSettings()
    const data = salvarSchema.parse(raw)
    await saveTelegramConfig({
      organizationId: ctx.organizationId,
      userId: ctx.userId,
      botToken: data.botToken,
      chatId: data.chatId,
    })
    revalidatePath("/configuracoes")
    return ok(undefined as void)
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    if (e instanceof z.ZodError) return fail(e.issues[0]?.message ?? "Dados inválidos.")
    if (e instanceof Error) return fail(e.message)
    return fail("Não foi possível salvar a configuração do Telegram.")
  }
}

export async function removerTelegramAction(): Promise<ActionResult<void>> {
  try {
    const ctx = await requireManageSettings()
    await clearTelegramConfig(ctx.organizationId)
    revalidatePath("/configuracoes")
    return ok(undefined as void)
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    if (e instanceof Error) return fail(e.message)
    return fail("Não foi possível remover a configuração.")
  }
}

/**
 * Dispara um envio real. Usa as credenciais efetivas (banco, com fallback
 * para env var da Vercel) — o mesmo caminho que o pipeline de alertas usa em
 * produção, então este teste reflete exatamente o que a Lu receberia.
 */
export async function testarTelegramAction(): Promise<ActionResult<{ detail: string }>> {
  try {
    const ctx = await requireManageSettings()
    const creds = await getEffectiveTelegramCreds(ctx.organizationId)
    if (!creds.token || !creds.chatId) {
      return fail(
        "Nenhuma credencial configurada (nem no banco, nem em TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID).",
      )
    }
    const agora = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
    const r = await sendTelegram(
      `✅ <b>TacoClip — canal de alertas operacional</b>\n` +
        `Teste disparado em ${agora} (America/Sao_Paulo) via /configuracoes.\n` +
        `Fonte da credencial: ${creds.source === "db" ? "banco (esta tela)" : "variável de ambiente da Vercel"}.`,
      { token: creds.token, chatId: creds.chatId },
    )
    return r.ok ? ok({ detail: r.detail }) : fail(r.detail)
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    if (e instanceof Error) return fail(e.message)
    return fail("Falha ao testar o envio.")
  }
}
