"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { TacoMark } from "@/components/taco-mark"

export function AuthForm({
  mode,
  signupClosed = false,
}: {
  mode: "sign-in" | "sign-up"
  signupClosed?: boolean
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = searchParams.get("next") || "/"
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")

  // Converte usuario para email interno (Better Auth exige email)
  function toEmail(u: string) {
    return u.includes("@") ? u : `${u.trim().toLowerCase()}@tacoclip.com.br`
  }
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isSignUp = mode === "sign-up"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const email = toEmail(username)
    const { error } = isSignUp
      ? await authClient.signUp.email({ email, password, name: username })
      : await authClient.signIn.email({ email, password })

    setLoading(false)

    if (error) {
      setError(error.message ?? "Algo deu errado")
      return
    }

    const dest =
      nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/"
    router.push(dest)
    router.refresh()
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4">
      <Card className="w-full max-w-[400px] rounded-[4px] border-border bg-card p-6 shadow-none">
        <div className="mb-6">
          <div>
            <span className="sr-only">TACO Assessoria de Comunicação — TACOCLIP</span>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TacoMark className="size-9 shrink-0" />
                <p className="text-[18px] font-semibold tracking-wide text-foreground">
                  TACO<span className="text-primary">CLIP</span>
                </p>
              </div>
              {/* title corrigido em 31/07/2026: dizia "Modo escuro Mission
                  Control", mas o tema virou claro (#F7F7F7) na conversão de
                  marca. O badge LIVE indica sistema no ar, não tema. */}
              <span className="mc-live" title="Sistema no ar">
                LIVE
              </span>
            </div>
            <div className="mt-3 h-px w-10 bg-primary" aria-hidden />
            {/* Corrigido em 31/07/2026: dizia "· dark only" (tema escuro), que
                deixou de ser verdade após a conversão para a paleta clara da
                logomarca. Trocado por texto factual sobre o produto. */}
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Mission control · TACO Assessoria
            </p>
          </div>
          <h1 className="mt-2 text-[15px] font-medium text-foreground">
            {isSignUp ? "Criar conta" : "Entrar no sistema"}
          </h1>
          <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
            {isSignUp
              ? "Cadastro limitado a 2 contas (agência)."
              : "Clipagem, CRM e Drive — acesso restrito."}
          </p>
        </div>

        {isSignUp && signupClosed ? (
          <p className="text-sm text-muted-foreground leading-relaxed" role="alert">
            {"Cadastro fechado: o TACOCLIP já tem 2 contas ativas. "}
            <Link href="/sign-in" className="text-foreground underline underline-offset-4">
              Entrar
            </Link>
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            <div className="flex flex-col gap-2">
              <Label htmlFor="username">Usuário</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="seu usuário"
                required
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                className="rounded-[4px]"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={isSignUp ? "new-password" : "current-password"}
                className="rounded-[4px]"
              />
            </div>

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full rounded-[4px] font-medium"
            >
              {loading ? "Aguarde…" : isSignUp ? "Criar conta" : "Entrar"}
            </Button>
          </form>
        )}

        <p className="text-sm text-muted-foreground text-center mt-6">
          {isSignUp ? "Já tem conta? " : "Ainda não tem conta? "}
          <Link
            href={isSignUp ? "/sign-in" : "/sign-up"}
            className="text-foreground font-medium underline-offset-4 hover:underline"
          >
            {isSignUp ? "Entrar" : "Criar conta"}
          </Link>
        </p>
      </Card>
    </main>
  )
}
