/**
 * Admin — teste do canal Telegram (Seção 29 do prompt v3).
 *
 * GET /api/admin/telegram-test                    → status (não envia nada)
 * GET /api/admin/telegram-test?enviar=confirmar   → envia mensagem de teste real
 *
 * Auth: Bearer CRON_SECRET | OPS_TASK_SECRET | sessão Better Auth — mesmo
 * padrão de /api/admin/taco-os. Disparo pela barra de endereços com a string
 * literal "confirmar", pelo mesmo motivo documentado lá: console e curl não
 * estão ao alcance do operador; o guard literal impede prefetch e crawler.
 *
 * O token NUNCA aparece na resposta: só o resultado do envio. O status
 * responde configured true/false sem revelar nenhum valor.
 */
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { isOpsAuthorized } from "@/lib/auth/ops"
import { sendTelegram, isTelegramConfigured } from "@/lib/tacoclip/telegram"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
export const maxDuration = 30

async function isAuthorized(req: Request): Promise<boolean> {
  if (isOpsAuthorized(req)) return true
  const session = await auth.api.getSession({ headers: await headers() })
  return Boolean(session?.user)
}

export async function GET(req: Request) {
  if (!(await isAuthorized(req))) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const configured = isTelegramConfigured()
  const url = new URL(req.url)

  if (url.searchParams.get("enviar") === "confirmar") {
    if (!configured) {
      return Response.json(
        {
          ok: false,
          configured,
          hint: "Crie TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID na Vercel (Settings → Environment Variables) e faça redeploy.",
        },
        { status: 400 },
      )
    }
    const agora = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
    const r = await sendTelegram(
      `✅ <b>TacoClip — canal de alertas operacional</b>\n` +
        `Teste disparado em ${agora} (America/Sao_Paulo).\n` +
        `Este bot entregará os alertas reputacionais da Seção 29.`,
    )
    return Response.json(
      { ok: r.ok, detail: r.detail, via: "GET?enviar=confirmar" },
      { status: r.ok ? 200 : 502 },
    )
  }

  return Response.json({
    ok: true,
    configured,
    hint: configured
      ? "Configurado. Dispare o teste real com ?enviar=confirmar"
      : "TELEGRAM_BOT_TOKEN e/ou TELEGRAM_CHAT_ID ausentes na Vercel.",
  })
}
