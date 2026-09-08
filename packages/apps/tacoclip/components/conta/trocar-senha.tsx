"use client"

/**
 * Troca de senha — o SaaS não tinha essa tela.
 *
 * CONTEXTO: a senha da conta admin estava versionada em texto puro em 3
 * arquivos do repositório (corrigido no PR #19). Remover do arquivo NÃO
 * invalida a senha — ela permanece no histórico do Git. A troca é
 * obrigatória, e até agora não havia interface para fazê-la.
 *
 * Usa `authClient.changePassword` do Better Auth, que:
 *  · exige a senha atual (impede troca por sessão sequestrada)
 *  · aplica o hash bcrypt do próprio Better Auth
 *  · com revokeOtherSessions, derruba as demais sessões ativas
 *
 * A senha NUNCA passa por Server Action nem por log: vai direto do
 * navegador para o endpoint do Better Auth, sobre HTTPS.
 */
import { useState } from "react"
import { authClient } from "@/lib/auth-client"

const MIN = 12

export function TrocarSenha() {
  const [atual, setAtual] = useState("")
  const [nova, setNova] = useState("")
  const [confirma, setConfirma] = useState("")
  const [revogar, setRevogar] = useState(true)
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "erro">("idle")
  const [msg, setMsg] = useState("")

  /** Força da senha — orientação, não bloqueio (exceto o mínimo). */
  function forca(s: string): { nivel: string; cor: string } {
    if (s.length === 0) return { nivel: "", cor: "" }
    let p = 0
    if (s.length >= 12) p++
    if (s.length >= 16) p++
    if (s.length >= 20) p++
    if (/[a-z]/.test(s) && /[A-Z]/.test(s)) p++
    if (/[0-9]/.test(s)) p++
    if (/[^A-Za-z0-9]/.test(s)) p++
    // Penaliza padrão repetitivo/sequencial (ex.: @@##1122, 123456, aaaa)
    if (/(.)\1{2,}/.test(s) || /(0123|1234|2345|abcd|qwer)/i.test(s)) p -= 2
    if (p <= 2) return { nivel: "fraca", cor: "text-destructive" }
    if (p <= 4) return { nivel: "razoável", cor: "text-muted-foreground" }
    return { nivel: "forte", cor: "text-positive" }
  }

  const f = forca(nova)
  const curta = nova.length > 0 && nova.length < MIN
  const difere = confirma.length > 0 && nova !== confirma
  const podeEnviar =
    atual.length > 0 && nova.length >= MIN && nova === confirma && estado !== "enviando"

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!podeEnviar) return
    setEstado("enviando")
    setMsg("")
    try {
      const { error } = await authClient.changePassword({
        currentPassword: atual,
        newPassword: nova,
        revokeOtherSessions: revogar,
      })
      if (error) {
        setEstado("erro")
        setMsg(error.message ?? "Não foi possível trocar a senha.")
        return
      }
      setEstado("ok")
      setMsg(
        revogar
          ? "Senha alterada. As outras sessões foram encerradas."
          : "Senha alterada.",
      )
      setAtual("")
      setNova("")
      setConfirma("")
    } catch (err) {
      setEstado("erro")
      setMsg(err instanceof Error ? err.message : "Erro inesperado.")
    }
  }

  const inputCls =
    "w-full rounded-[4px] border border-input bg-card px-3 py-2 text-[13px] " +
    "text-foreground outline-none focus-visible:border-ring"

  return (
    <form onSubmit={enviar} className="space-y-3">
      <div>
        <label htmlFor="pw-atual" className="mc-panel-meta mb-1 block">
          Senha atual
        </label>
        <input
          id="pw-atual"
          type="password"
          autoComplete="current-password"
          value={atual}
          onChange={(e) => setAtual(e.target.value)}
          className={inputCls}
          required
        />
      </div>

      <div>
        <label htmlFor="pw-nova" className="mc-panel-meta mb-1 block">
          Nova senha
        </label>
        <input
          id="pw-nova"
          type="password"
          autoComplete="new-password"
          value={nova}
          onChange={(e) => setNova(e.target.value)}
          className={inputCls}
          required
          minLength={MIN}
        />
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-[11px] text-muted-foreground">
            Mínimo {MIN} caracteres. Prefira uma senha gerada pelo navegador.
          </span>
          {f.nivel && (
            <span className={`font-mono text-[10px] uppercase tracking-wider ${f.cor}`}>
              {f.nivel}
            </span>
          )}
        </div>
        {curta && (
          <p className="mt-1 text-[11px] text-destructive">
            Faltam {MIN - nova.length} caractere(s).
          </p>
        )}
      </div>

      <div>
        <label htmlFor="pw-conf" className="mc-panel-meta mb-1 block">
          Confirmar nova senha
        </label>
        <input
          id="pw-conf"
          type="password"
          autoComplete="new-password"
          value={confirma}
          onChange={(e) => setConfirma(e.target.value)}
          className={inputCls}
          required
        />
        {difere && (
          <p className="mt-1 text-[11px] text-destructive">As senhas não coincidem.</p>
        )}
      </div>

      <label className="flex items-start gap-2 text-[12px] text-muted-foreground">
        <input
          type="checkbox"
          checked={revogar}
          onChange={(e) => setRevogar(e.target.checked)}
          className="mt-0.5"
        />
        <span>
          Encerrar as outras sessões ativas.{" "}
          <strong className="text-foreground">Recomendado</strong> — se a senha antiga
          vazou, quem estiver logado com ela perde o acesso.
        </span>
      </label>

      <button
        type="submit"
        disabled={!podeEnviar}
        className="rounded-[4px] bg-primary px-4 py-2 text-[13px] font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
      >
        {estado === "enviando" ? "Alterando…" : "Alterar senha"}
      </button>

      {msg && (
        <p
          className={`text-[12px] ${
            estado === "ok" ? "text-positive" : "text-destructive"
          }`}
          role="status"
        >
          {msg}
        </p>
      )}
    </form>
  )
}
