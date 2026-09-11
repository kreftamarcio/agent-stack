/**
 * TELEGRAM — canal de entrega de alertas reputacionais.
 *
 * A Seção 29 do prompt v3 manda enviar reputation_alert "imediatamente para
 * revisão humana". Até hoje NÃO EXISTIA canal de entrega: o alerta ficava no
 * banco esperando alguém abrir o painel. Alerta que ninguém vê não é alerta.
 * Com 70% do acesso vindo de smartphone, o Bot API do Telegram é a resposta
 * free-tier: gratuito, sem limite prático para este volume, push nativo.
 *
 * ── CONFIGURAÇÃO ─────────────────────────────────────────────────────────────
 * Duas formas, nessa ordem de prioridade:
 *  1. Pela própria UI do TacoClip (/configuracoes → cartão "Telegram"),
 *     gravada cifrada no banco via lib/tacoclip/telegram-config.ts — edita e
 *     testa sem redeploy. Esta é a forma recomendada.
 *  2. Variáveis de ambiente TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID na Vercel —
 *     mantidas como fallback para quem preferir configurar assim, ou para
 *     quando o banco ainda não tem nada salvo.
 *
 * ── CONTRATO ────────────────────────────────────────────────────────────────
 * NUNCA lança: falha de alerta não pode derrubar o pipeline de coleta.
 * Devolve { ok, detail } e loga o erro. Sem token configurado → skip explícito
 * (nunca silencioso — achado A1 vale aqui também).
 */

/**
 * Normaliza valor de env var colado à mão: remove espaços, quebras de linha
 * e aspas acidentais. Um Enter no fim de TELEGRAM_BOT_TOKEN quebra a URL da
 * API e o Telegram responde HTTP 404 — medido em produção em 30/07/2026.
 */
function limparEnv(v: string | undefined): string {
  return (v ?? "").trim().replace(/^["']+|["']+$/g, "").trim()
}

export function isTelegramConfigured(): boolean {
  return Boolean(
    limparEnv(process.env.TELEGRAM_BOT_TOKEN) && limparEnv(process.env.TELEGRAM_CHAT_ID),
  )
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

export type TelegramResult = { ok: boolean; detail: string }

/**
 * Envia texto (HTML restrito do Telegram: b, i, a, code).
 *
 * `creds` é opcional: quando informado (vindo do banco via
 * getEffectiveTelegramCreds), tem prioridade sobre as env vars. Sem `creds`,
 * cai para o comportamento original (só env) — mantém compatibilidade com
 * quem já chamava esta função direto.
 */
export async function sendTelegram(
  text: string,
  creds?: { token: string | null; chatId: string | null },
): Promise<TelegramResult> {
  const token = limparEnv(creds?.token ?? process.env.TELEGRAM_BOT_TOKEN)
  const chatId = limparEnv(creds?.chatId ?? process.env.TELEGRAM_CHAT_ID)
  if (!token || !chatId) {
    const detail = "TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID ausentes — alerta NÃO enviado"
    console.warn(`[telegram] ${detail}`)
    return { ok: false, detail }
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: text.slice(0, 4096), // limite do Telegram por mensagem
        parse_mode: "HTML",
        disable_web_page_preview: false,
      }),
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) {
      const bodyText = (await res.text()).slice(0, 300)
      console.error(`[telegram] HTTP ${res.status}: ${bodyText}`)

      // A descrição VEM DO TELEGRAM (campo `description` do erro) — não é
      // suposição nossa. Versão anterior mapeava status→causa por chute;
      // "Bad Request: chat not found" (400) e "Forbidden: bot was blocked"
      // (403) têm significados diferentes que um mapa fixo não distingue.
      let descricaoReal: string | null = null
      try {
        const parsed = JSON.parse(bodyText) as { description?: string }
        descricaoReal = parsed.description ?? null
      } catch {
        // corpo não era JSON — segue sem descrição real
      }

      // Tradução das duas causas mais comuns e documentadas do Telegram,
      // SÓ quando a descrição real bate com o texto conhecido.
      let acao = ""
      if (descricaoReal?.includes("chat not found")) {
        acao =
          " — o bot nunca recebeu mensagem deste chat_id: abra t.me/clipagem_bot e mande qualquer mensagem, depois repita o teste"
      } else if (descricaoReal?.includes("blocked")) {
        acao = " — o destinatário bloqueou o bot"
      } else if (res.status === 404) {
        acao = " — token malformado: recopie pelo botão do BotFather (sem espaços/aspas)"
      } else if (res.status === 401) {
        acao = " — token revogado/errado: pegue o atual em /mybots → API Token"
      }

      const detail = descricaoReal
        ? `HTTP ${res.status}: ${descricaoReal}${acao}`
        : `HTTP ${res.status}${acao}`
      return { ok: false, detail }
    }
    return { ok: true, detail: "enviado" }
  } catch (e) {
    const detail = e instanceof Error ? e.message.slice(0, 160) : "erro de rede"
    console.error(`[telegram] ${detail}`)
    return { ok: false, detail }
  }
}

/**
 * Formata um alerta reputacional no shape da Seção 29/37 do prompt v3.
 * Curto de propósito: notificação é gatilho para abrir o TacoClip, não laudo.
 */
export function formatReputationAlert(a: {
  clientName: string
  title: string
  sourceName: string
  url: string
  risk: "crítico" | "alto" | "médio" | "baixo"
  factLocation?: string | null
}): string {
  const risco = a.risk === "crítico" ? "🔴 CRÍTICO" : a.risk === "alto" ? "🟠 ALTO" : a.risk === "médio" ? "🟡 MÉDIO" : "🟢 BAIXO"
  return [
    `<b>⚠ Alerta reputacional — ${risco}</b>`,
    `<b>Cliente:</b> ${escapeHtml(a.clientName)}`,
    `<b>Veículo:</b> ${escapeHtml(a.sourceName)}${a.factLocation ? ` · ${escapeHtml(a.factLocation)}` : ""}`,
    escapeHtml(a.title),
    `<a href="${escapeHtml(a.url)}">Abrir matéria</a> · revisão humana obrigatória`,
  ].join("\n")
}
