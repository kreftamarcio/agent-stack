/**
 * Cliente Groq com sanitização de chaves, lazy model, rotação e
 * fallback automático via Vercel AI Gateway.
 *
 * Env:
 *   GROQ_API_KEY, GROQ_API_KEY1, GROQ_API_KEY_2 (ou GROQ_API_KEYS=csv)
 *   AI_GATEWAY_API_KEY            → ativa o fallback pelo gateway
 *   AI_GATEWAY_CHAT_MODEL         → default: groq/<GROQ_CHAT_MODEL>
 *   AI_GATEWAY_ANALYZE_MODEL      → default: groq/<GROQ_ANALYZE_MODEL>
 *
 * Acesso dinâmico a process.env evita inlining vazio no build Next.
 */
import { createGroq, type GroqProvider } from "@ai-sdk/groq"
import type { LanguageModel } from "ai"

/** Remove aspas, BOM, CR e espaços invisíveis comuns em .env do Windows. */
export function sanitizeApiKey(raw: string | undefined | null): string | null {
  if (raw == null) return null
  let k = String(raw)
  if (k.charCodeAt(0) === 0xfeff) k = k.slice(1)
  k = k.trim()
  if (
    (k.startsWith('"') && k.endsWith('"')) ||
    (k.startsWith("'") && k.endsWith("'"))
  ) {
    k = k.slice(1, -1).trim()
  }
  k = k.replace(/[\u200B-\u200D\uFEFF\u00A0]/g, "")
  if (!k) return null
  return k
}

function env(name: string): string | undefined {
  const v = process.env[name]
  if (v == null) return undefined
  const t = String(v).trim()
  return t.length ? t : undefined
}

function collectKeys(): string[] {
  const fromCsv = (env("GROQ_API_KEYS") || "")
    .split(",")
    .map((s) => sanitizeApiKey(s))
    .filter((k): k is string => Boolean(k))

  const singles = [
    sanitizeApiKey(env("GROQ_API_KEY")),
    sanitizeApiKey(env("GROQ_API_KEY1")),
    sanitizeApiKey(env("GROQ_API_KEY_2")),
  ].filter((k): k is string => Boolean(k))

  const all = [...singles, ...fromCsv]
  const valid = all.filter((k) => k.startsWith("gsk_") || k.length >= 40)
  return [...new Set(valid)]
}

export function isGroqConfigured(): boolean {
  return collectKeys().length > 0
}

export function getGroqKeys(): string[] {
  return collectKeys()
}

/** Vercel AI Gateway disponível? Ativa o fallback de provider. */
export function isGatewayConfigured(): boolean {
  return Boolean(env("AI_GATEWAY_API_KEY"))
}

/** IA disponível por qualquer caminho (Groq direto OU gateway). */
export function isAiConfigured(): boolean {
  return isGroqConfigured() || isGatewayConfigured()
}

function baseURL(): string {
  return env("GROQ_BASE_URL") || "https://api.groq.com/openai/v1"
}

/** Provider apontando para a 1ª chave disponível. */
export function getGroqProvider(apiKey?: string): GroqProvider {
  if (apiKey) return createGroq({ apiKey, baseURL: baseURL() })
  const [primary] = collectKeys()
  return primary
    ? createGroq({ apiKey: primary, baseURL: baseURL() })
    : createGroq({ baseURL: baseURL() })
}

export function getChatModelId(): string {
  return env("GROQ_CHAT_MODEL") || "llama-3.1-8b-instant"
}

export function getAnalyzeModelId(): string {
  return env("GROQ_ANALYZE_MODEL") || "llama-3.3-70b-versatile"
}

/**
 * IDs de modelo no formato do AI Gateway ("provider/modelo").
 * Passar essa string como `model` roteia pelo Vercel AI Gateway quando
 * AI_GATEWAY_API_KEY está no env (suporte nativo do pacote `ai`).
 */
function gatewayModelId(kind: "chat" | "analyze"): string {
  if (kind === "chat") {
    return env("AI_GATEWAY_CHAT_MODEL") || `groq/${getChatModelId()}`
  }
  return env("AI_GATEWAY_ANALYZE_MODEL") || `groq/${getAnalyzeModelId()}`
}

/**
 * Provider sintético do gateway: ignora a chave e devolve o model id
 * string do gateway, que o SDK `ai` roteia automaticamente.
 * Tipado como GroqProvider para compat com os call sites existentes.
 */
function gatewayProvider(kind: "chat" | "analyze"): GroqProvider {
  const id = gatewayModelId(kind)
  return ((_modelId?: string) => id as unknown as LanguageModel) as unknown as GroqProvider
}

/** Modelo de chat (lazy). Usa gateway se Groq não tiver chave. */
export function getChatModel(): LanguageModel {
  if (collectKeys().length === 0 && isGatewayConfigured()) {
    return gatewayModelId("chat") as unknown as LanguageModel
  }
  return getGroqProvider()(getChatModelId())
}

/** Modelo de análise (lazy). Usa gateway se Groq não tiver chave. */
export function getAnalyzeModel(): LanguageModel {
  if (collectKeys().length === 0 && isGatewayConfigured()) {
    return gatewayModelId("analyze") as unknown as LanguageModel
  }
  return getGroqProvider()(getAnalyzeModelId())
}

export function isAuthOrQuotaError(message: string): boolean {
  const m = message.toLowerCase()
  return (
    m.includes("401") ||
    m.includes("403") ||
    m.includes("unauthorized") ||
    m.includes("invalid api key") ||
    m.includes("invalid_api_key") ||
    m.includes("authentication") ||
    m.includes("quota") ||
    m.includes("insufficient_quota")
  )
}

/**
 * Executa `fn` com cada chave Groq até sucesso.
 * Se não houver chave, ou todas falharem com 401/quota/429, e o
 * AI Gateway estiver configurado, faz uma última tentativa via gateway.
 *
 * O callback recebe um "provider": no caminho gateway ele ignora o
 * modelId passado e devolve o model id string do gateway (ex.:
 * "groq/llama-3.3-70b-versatile"), roteado nativamente pelo SDK `ai`.
 */
export async function withGroqKeyRotation<T>(
  fn: (provider: GroqProvider, apiKey: string) => Promise<T>,
  opts?: { kind?: "chat" | "analyze" },
): Promise<T> {
  const kind = opts?.kind ?? "analyze"
  const keys = collectKeys()

  // Sem chave Groq: gateway direto (ou erro se nenhum caminho existe).
  if (keys.length === 0) {
    if (isGatewayConfigured()) {
      return await fn(gatewayProvider(kind), "gateway")
    }
    throw new Error("GROQ_API_KEY não configurada (e sem AI_GATEWAY_API_KEY)")
  }

  let lastError: unknown
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]!
    try {
      return await fn(createGroq({ apiKey: key, baseURL: baseURL() }), key)
    } catch (err) {
      lastError = err
      const msg = err instanceof Error ? err.message : String(err)
      const canRotate =
        isAuthOrQuotaError(msg) ||
        msg.includes("429") ||
        msg.includes("rate_limit")
      if (!canRotate) throw err
      if (i === keys.length - 1) {
        // Última chave falhou: tenta o gateway antes de desistir.
        if (isGatewayConfigured()) {
          console.warn(
            `[groq] todas as chaves falharam (${msg.slice(0, 60)}), roteando via AI Gateway…`,
          )
          return await fn(gatewayProvider(kind), "gateway")
        }
        throw err
      }
      console.warn(
        `[groq] chave #${i + 1} falhou (${msg.slice(0, 80)}), tentando próxima…`,
      )
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError))
}

/** Probe ao vivo (models). Não expõe a chave. */
export async function probeGroqLive(): Promise<{
  ok: boolean
  detail: string
  keysPresent: number
}> {
  const keys = collectKeys()
  if (keys.length === 0) {
    if (isGatewayConfigured()) {
      return {
        ok: true,
        detail: "sem chave Groq direta · AI Gateway ativo (fallback)",
        keysPresent: 0,
      }
    }
    return { ok: false, detail: "nenhuma chave no env", keysPresent: 0 }
  }
  const base = baseURL()
  for (let i = 0; i < keys.length; i++) {
    try {
      const res = await fetch(`${base}/models`, {
        headers: { Authorization: `Bearer ${keys[i]}` },
        signal: AbortSignal.timeout(12_000),
      })
      if (res.ok) {
        return {
          ok: true,
          detail: `key #${i + 1}/${keys.length} ok`,
          keysPresent: keys.length,
        }
      }
      const body = await res.text()
      if (i === keys.length - 1) {
        // Chaves falharam, mas o gateway pode salvar o dia.
        if (isGatewayConfigured()) {
          return {
            ok: true,
            detail: `chaves Groq com HTTP ${res.status} · AI Gateway ativo (fallback)`,
            keysPresent: keys.length,
          }
        }
        return {
          ok: false,
          detail: `key #${i + 1} HTTP ${res.status}: ${body.slice(0, 80)}`,
          keysPresent: keys.length,
        }
      }
    } catch (e) {
      if (i === keys.length - 1) {
        if (isGatewayConfigured()) {
          return {
            ok: true,
            detail: "chaves Groq inacessíveis · AI Gateway ativo (fallback)",
            keysPresent: keys.length,
          }
        }
        return {
          ok: false,
          detail: e instanceof Error ? e.message : "erro de rede",
          keysPresent: keys.length,
        }
      }
    }
  }
  return {
    ok: false,
    detail: "todas as chaves falharam",
    keysPresent: keys.length,
  }
}
