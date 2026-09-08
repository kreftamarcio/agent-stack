"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import useSWR from "swr"
import {
  getAnalysisQueue,
  runAnalysisBatchStep,
} from "@/app/actions/admin"
import { Button } from "@/components/ui/button"
import { Sparkles, Square, Play } from "lucide-react"
import { cn } from "@/lib/utils"

type Props = {
  /** Classes extras no container */
  className?: string
  /** Compacto (Feed) vs painel completo (Comando) */
  compact?: boolean
  /** Callback após cada lote bem-sucedido */
  onProgress?: () => void
}

/**
 * Batch IA contínuo com progresso real (Neon).
 * Loop no client: cada passo = 1 server action (≤90 artigos, Hobby 60s).
 * Stop seguro entre lotes.
 */
export function BatchAnalyzePanel({ className, compact, onProgress }: Props) {
  const { data: queue, mutate } = useSWR("analysis-queue", getAnalysisQueue, {
    refreshInterval: 15_000,
  })
  const [running, setRunning] = useState(false)
  const [sessionAnalyzed, setSessionAnalyzed] = useState(0)
  const [sessionFailed, setSessionFailed] = useState(0)
  const [sessionStartPending, setSessionStartPending] = useState<number | null>(
    null,
  )
  const [lastError, setLastError] = useState<string | null>(null)
  const [lastMsg, setLastMsg] = useState<string | null>(null)
  const stopRef = useRef(false)
  const loopRef = useRef(false)

  const pending = queue?.pending ?? 0
  const total = queue?.total ?? 0
  const coveragePct = queue?.coveragePct ?? 0

  const progressPct =
    sessionStartPending && sessionStartPending > 0
      ? Math.min(
          100,
          Math.round((sessionAnalyzed / sessionStartPending) * 1000) / 10,
        )
      : pending === 0
        ? 100
        : 0

  const stop = useCallback(() => {
    stopRef.current = true
    setRunning(false)
    setLastMsg("Batch pausado")
  }, [])

  const start = useCallback(async () => {
    if (loopRef.current) return
    stopRef.current = false
    loopRef.current = true
    setRunning(true)
    setLastError(null)
    setSessionAnalyzed(0)
    setSessionFailed(0)

    const snap = await mutate()
    const startPending = snap?.pending ?? pending
    setSessionStartPending(startPending)

    if (!startPending || startPending <= 0) {
      setLastMsg("Fila IA vazia")
      setRunning(false)
      loopRef.current = false
      return
    }

    setLastMsg("Batch em execução…")
    let analyzedAcc = 0
    let failedAcc = 0

    try {
      while (!stopRef.current) {
        const step = await runAnalysisBatchStep(120)
        analyzedAcc += step.analyzed
        failedAcc += step.failed
        setSessionAnalyzed(analyzedAcc)
        setSessionFailed(failedAcc)

        if (step.error) {
          setLastError(step.error)
          setLastMsg(
            `Lote: +${step.analyzed} · falhas ${step.failed} · restam ${step.remaining.toLocaleString("pt-BR")}`,
          )
          // Auth/quota: para; outros erros: continua se ainda processou algo
          if (
            step.error.includes("indisponível") ||
            step.error.includes("temporariamente") ||
            step.error.includes("Limite de requisições")
          ) {
            break
          }
        } else {
          setLastMsg(
            `Lote: +${step.analyzed} · restam ${step.remaining.toLocaleString("pt-BR")}`,
          )
        }

        await mutate()
        onProgress?.()

        if (step.remaining <= 0 || (step.analyzed === 0 && step.failed === 0)) {
          setLastMsg(
            step.remaining <= 0
              ? "Fila IA concluída"
              : "Sem progresso no lote — verifique Groq",
          )
          break
        }
        // Se o lote não avançou por erro de IA, não busy-loop
        if (step.analyzed === 0 && step.error) break

        // Respiro leve entre lotes (rate limit Groq)
        await new Promise((r) => setTimeout(r, 400))
      }
    } catch (e) {
      setLastError(e instanceof Error ? e.message : "Falha no batch")
    } finally {
      setRunning(false)
      loopRef.current = false
      await mutate()
      onProgress?.()
    }
  }, [mutate, onProgress, pending])

  useEffect(() => {
    return () => {
      stopRef.current = true
    }
  }, [])

  if (compact) {
    return (
      <div
        className={cn(
          "flex flex-wrap items-center gap-2",
          className,
        )}
      >
        {running ? (
          <Button
            size="sm"
            variant="outline"
            onClick={stop}
            className="h-8 gap-1.5 rounded-[4px] border-border bg-transparent text-[12px]"
          >
            <Square className="size-3.5" aria-hidden />
            Parar batch
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={start}
            disabled={pending <= 0}
            className="h-8 gap-1.5 rounded-[4px] text-[12px] font-medium"
          >
            <Play className="size-3.5" aria-hidden />
            Batch IA
            {pending > 0
              ? ` (${pending.toLocaleString("pt-BR")})`
              : ""}
          </Button>
        )}
        {(running || sessionAnalyzed > 0) && (
          <span className="font-mono text-[10px] text-primary" aria-live="polite">
            {progressPct}% · +{sessionAnalyzed}
            {sessionFailed > 0 ? ` · falhas ${sessionFailed}` : ""}
          </span>
        )}
        {lastError && (
          <span className="max-w-[220px] truncate text-[10px] text-muted-foreground" title={lastError}>
            {lastError}
          </span>
        )}
      </div>
    )
  }

  return (
    <section className={cn("mc-panel", className)}>
      <div className="mc-panel-header">
        <h2 className="mc-panel-title flex items-center gap-2">
          <Sparkles className="size-3.5 text-primary" aria-hidden />
          Batch IA
        </h2>
        <span className="mc-panel-meta">
          {running ? "RUNNING" : pending > 0 ? "FILA" : "IDLE"}
        </span>
      </div>
      <div className="space-y-3 p-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <p className="mc-metric-sm text-primary">
              {pending.toLocaleString("pt-BR")}
            </p>
            <p className="mc-label">Pendentes</p>
          </div>
          <div>
            <p className="mc-metric-sm">
              {(queue?.analyzed ?? 0).toLocaleString("pt-BR")}
            </p>
            <p className="mc-label">Analisadas</p>
          </div>
          <div>
            <p className="mc-metric-sm">{coveragePct}%</p>
            <p className="mc-label">Cobertura</p>
          </div>
          <div>
            <p className="mc-metric-sm">
              {total.toLocaleString("pt-BR")}
            </p>
            <p className="mc-label">Total menções</p>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Progresso da sessão
            </span>
            <span className="font-mono text-[12px] tabular-nums text-primary">
              {progressPct}%
            </span>
          </div>
          <div className="mc-bar-track">
            <div
              className="mc-bar-fill transition-[width] duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mc-label">
            +{sessionAnalyzed.toLocaleString("pt-BR")} nesta sessão
            {sessionFailed > 0
              ? ` · ${sessionFailed.toLocaleString("pt-BR")} falhas`
              : ""}
            {sessionStartPending
              ? ` · meta inicial ${sessionStartPending.toLocaleString("pt-BR")}`
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {running ? (
            <Button
              size="sm"
              variant="outline"
              onClick={stop}
              className="h-8 gap-1.5 rounded-[4px] border-border bg-transparent text-[12px]"
            >
              <Square className="size-3.5" aria-hidden />
              Parar
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={start}
              disabled={pending <= 0}
              className="h-8 gap-1.5 rounded-[4px] text-[12px] font-medium"
            >
              <Play className="size-3.5" aria-hidden />
              {pending > 0
                ? `Iniciar batch (${pending.toLocaleString("pt-BR")})`
                : "Fila vazia"}
            </Button>
          )}
          {lastMsg && (
            <span
              className="font-mono text-[11px] text-muted-foreground"
              aria-live="polite"
            >
              {lastMsg}
            </span>
          )}
        </div>

        {lastError && (
          <p
            className="rounded-[4px] border border-border bg-muted px-3 py-2 text-[12px] text-foreground"
            role="alert"
          >
            {lastError}
          </p>
        )}

        <p className="text-[11px] text-muted-foreground">
          Processa em lotes no servidor (Hobby 60s). O loop continua no browser
          até a fila zerar, erro de cota/auth ou você parar. Progresso = contagem
          real no Neon.
        </p>
      </div>
    </section>
  )
}
