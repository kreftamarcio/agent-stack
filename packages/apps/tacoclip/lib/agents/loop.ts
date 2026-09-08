/**
 * Debug loop do AGENTES.md — máximo 6 tentativas distintas.
 * Após 6: simplify + advance (não trava o fluxo).
 */

export const MAX_DEBUG_ATTEMPTS = 6

export type DebugLoopOptions = {
  maxAttempts?: number
  /** Se true, não retenta (ex.: 401 auth permanente) */
  isFatal?: (error: unknown) => boolean
  /** Backoff base em ms (tentativa n → base * n) */
  backoffMs?: number
  label?: string
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

export function isRecoverableError(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase()
  if (
    msg.includes("401") ||
    msg.includes("unauthorized") ||
    msg.includes("invalid api key") ||
    msg.includes("invalid_api_key") ||
    msg.includes("forbidden") ||
    msg.includes("403")
  ) {
    return false
  }
  return (
    msg.includes("429") ||
    msg.includes("rate") ||
    msg.includes("timeout") ||
    msg.includes("etimedout") ||
    msg.includes("econnreset") ||
    msg.includes("fetch failed") ||
    msg.includes("network") ||
    msg.includes("503") ||
    msg.includes("502") ||
    msg.includes("temporarily")
  )
}

/**
 * Executa `fn` até sucesso ou maxAttempts.
 * Retorna { value, attempts } ou lança após esgotar (se fatal) /
 * retorna último erro embrulhado via throw com attempts.
 */
export async function withDebugLoop<T>(
  fn: (attempt: number) => Promise<T>,
  opts: DebugLoopOptions = {},
): Promise<{ value: T; attempts: number }> {
  const max = opts.maxAttempts ?? MAX_DEBUG_ATTEMPTS
  const backoff = opts.backoffMs ?? 400
  let lastError: unknown

  for (let attempt = 1; attempt <= max; attempt++) {
    try {
      const value = await fn(attempt)
      return { value, attempts: attempt }
    } catch (err) {
      lastError = err
      const fatal = opts.isFatal?.(err) ?? !isRecoverableError(err)
      const label = opts.label ?? "agent"
      console.warn(
        `[debug-loop:${label}] tentativa ${attempt}/${max} falhou:`,
        err instanceof Error ? err.message : err,
      )
      if (fatal || attempt === max) break
      await sleep(backoff * attempt)
    }
  }

  const err =
    lastError instanceof Error
      ? lastError
      : new Error(String(lastError ?? "debug loop failed"))
  ;(err as Error & { attempts?: number }).attempts = max
  throw err
}

export async function timed<T>(
  fn: () => Promise<T>,
): Promise<{ value: T; durationMs: number }> {
  const t0 = Date.now()
  const value = await fn()
  return { value, durationMs: Date.now() - t0 }
}
