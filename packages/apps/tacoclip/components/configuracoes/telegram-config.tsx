"use client"

/**
 * Aba de autenticação do Telegram — dentro do próprio TacoClip.
 *
 * Substitui o ciclo "cola env var na Vercel → redeploy → espera → testa" por
 * um formulário que grava no banco (cifrado) e testa na hora. O pedido veio
 * direto do Márcio depois de várias rodadas de configuração via Vercel que
 * não convergiam — a causa raiz nunca ficou visível porque cada tentativa
 * exigia um deploy novo para ser observada.
 *
 * O token NUNCA volta do servidor para este componente: o campo de senha
 * começa vazio mesmo quando já há um configurado (ver `status.configured`).
 * Deixar em branco ao salvar PRESERVA o token atual — só troca o chat_id.
 */
import { useState, useTransition } from "react"
import {
  salvarTelegramAction,
  testarTelegramAction,
  removerTelegramAction,
} from "@/app/actions/telegram-config"

type Status = {
  configured: boolean
  chatId: string | null
  updatedAt: string | null
  fallbackToEnv: boolean
}

export function TelegramConfig({ status }: { status: Status }) {
  const [token, setToken] = useState("")
  const [chatId, setChatId] = useState(status.chatId ?? "")
  const [pending, startTransition] = useTransition()
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro" | "info"; texto: string } | null>(null)

  function salvar(e: React.FormEvent) {
    e.preventDefault()
    setMsg(null)
    startTransition(async () => {
      const r = await salvarTelegramAction({ botToken: token || undefined, chatId })
      if (r.ok) {
        setToken("") // nunca mantém o valor digitado na tela após salvar
        setMsg({ tipo: "ok", texto: "Configuração salva. Clique em Testar para confirmar." })
      } else {
        setMsg({ tipo: "erro", texto: r.error })
      }
    })
  }

  function testar() {
    setMsg(null)
    startTransition(async () => {
      const r = await testarTelegramAction()
      setMsg({
        tipo: r.ok ? "ok" : "erro",
        texto: r.ok ? "Mensagem entregue no Telegram." : r.error,
      })
    })
  }

  function remover() {
    setMsg(null)
    startTransition(async () => {
      const r = await removerTelegramAction()
      if (r.ok) {
        setChatId("")
        setMsg({ tipo: "info", texto: "Configuração removida." })
      } else {
        setMsg({ tipo: "erro", texto: r.error })
      }
    })
  }

  const inputCls =
    "w-full rounded-[4px] border border-input bg-card px-3 py-2 text-[13px] " +
    "text-foreground outline-none focus-visible:border-ring font-mono"

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-[12px]">
        <span
          className={`rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
            status.configured
              ? "border-positive/40 text-positive"
              : status.fallbackToEnv
                ? "border-border text-muted-foreground"
                : "border-destructive/40 text-destructive"
          }`}
        >
          {status.configured
            ? "configurado no banco"
            : status.fallbackToEnv
              ? "usando env var da vercel"
              : "não configurado"}
        </span>
        {status.updatedAt && (
          <span className="text-muted-foreground">
            atualizado em {new Date(status.updatedAt).toLocaleString("pt-BR")}
          </span>
        )}
      </div>

      <form onSubmit={salvar} className="space-y-3">
        <div>
          <label htmlFor="tg-token" className="mc-panel-meta mb-1 block">
            Token do bot (@BotFather)
          </label>
          <input
            id="tg-token"
            type="password"
            autoComplete="off"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder={status.configured ? "•••••••••• (deixe em branco para manter o atual)" : "000000000:AA..."}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="tg-chat" className="mc-panel-meta mb-1 block">
            Chat ID
          </label>
          <input
            id="tg-chat"
            type="text"
            value={chatId}
            onChange={(e) => setChatId(e.target.value)}
            placeholder="8336405290"
            className={inputCls}
            required
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Abra t.me/clipagem_bot, mande qualquer mensagem, depois pegue o id em{" "}
            <code className="font-mono text-[10px] text-primary">
              api.telegram.org/bot&lt;TOKEN&gt;/getUpdates
            </code>
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={pending || !chatId.trim()}
            className="rounded-[4px] bg-primary px-4 py-2 text-[13px] font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
          >
            {pending ? "Salvando…" : "Salvar"}
          </button>
          <button
            type="button"
            onClick={testar}
            disabled={pending || (!status.configured && !status.fallbackToEnv)}
            className="rounded-[4px] border border-border bg-card px-4 py-2 text-[13px] font-medium text-foreground hover:bg-muted disabled:opacity-40"
          >
            {pending ? "Testando…" : "Testar envio"}
          </button>
          {status.configured && (
            <button
              type="button"
              onClick={remover}
              disabled={pending}
              className="rounded-[4px] px-4 py-2 text-[13px] font-medium text-destructive hover:bg-destructive/10 disabled:opacity-40"
            >
              Remover
            </button>
          )}
        </div>
      </form>

      {msg && (
        <p
          className={`text-[12px] ${
            msg.tipo === "ok"
              ? "text-positive"
              : msg.tipo === "erro"
                ? "text-destructive"
                : "text-muted-foreground"
          }`}
          role="status"
        >
          {msg.texto}
        </p>
      )}
    </div>
  )
}
