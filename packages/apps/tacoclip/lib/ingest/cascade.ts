/**
 * Orquestrador de cascata — redundância de coleta em free tier.
 *
 * ── O PROBLEMA ──────────────────────────────────────────────────────────────
 * Em free tier a cota acaba. Quando acaba, a coleta simplesmente para: no
 * probe live de 29/07/2026, SEIS hosts RapidAPI estavam em HTTP 429
 * simultaneamente — incluindo o google-news13, tratado como espinha da coleta.
 *
 * A resposta não é "achar a melhor API". É ter uma ORDEM DE TENTATIVA que
 * degrada em vez de parar.
 *
 * ── A ORDEM, E POR QUE ELA É ESTA ───────────────────────────────────────────
 *
 *   1. RSS direto do veículo      sem cota · URL canônica · mais preciso
 *   2. Google News RSS            sem cota · maior volume medido
 *   3. real-time-news-data        RapidAPI · devolve URL CANÔNICA
 *   4. news-api14                 RapidAPI · fallback
 *   5. google-news13              RapidAPI · último (medido: 31x pior)
 *
 * As duas primeiras vêm antes por não terem cota — assim PRESERVAM as pagas
 * para quando forem realmente necessárias. Medição de 30/07/2026, mesma
 * consulta, mesmos municípios:
 *
 *   Santa Catarina    Google News RSS 1.138  ×  google-news13 36   (31x)
 *   Florianópolis     Google News RSS   394  ×  google-news13 63   (6,3x)
 *   Joinville         Google News RSS   316  ×  google-news13 28   (11,3x)
 *
 * Colocar a paga antes da grátis gastaria cota para receber menos.
 *
 * ── QUANDO A CASCATA AVANÇA (e quando NÃO avança) ───────────────────────────
 * Avança em `quota` e `error`. NÃO avança em `empty`.
 *
 * Isso é a razão de existir o FetchOutcome tipado: se a fonte respondeu e
 * genuinamente não há notícia sobre o cliente, tentar outro provedor só
 * queima cota para receber o mesmo zero. Foi o que medi no GDELT — "Bugio
 * Casa de Cultura" retornou 0 com HTTP 200, enquanto o RSS achou 9.
 */
import {
  providerBudget,
  runAdapter,
  type FetchOutcome,
} from "./provider-budget"

type RawArticle = {
  title: string
  url: string
  snippet: string | null
  publishedAt: Date | null
  domain: string
}

/** Um degrau da cascata. */
export type CascadeStep = {
  provider: string
  /** Custo em unidades de orçamento (YouTube search = 100 unidades). */
  cost?: number
  /** `false` faz o degrau ser pulado como `not_configured`. */
  available: () => boolean
  run: () => Promise<RawArticle[]>
}

export type CascadeReport = {
  query: string
  /** Provedor que efetivamente entregou, ou null se todos falharam. */
  servedBy: string | null
  items: RawArticle[]
  /** Trilha de TODAS as tentativas, em ordem — auditoria do ciclo. */
  attempts: FetchOutcome<RawArticle>[]
  totalMs: number
  /** true quando nenhum degrau entregou E houve ao menos um `quota`. */
  exhausted: boolean
}

/**
 * Executa os degraus em ordem até um entregar.
 *
 * Nunca devolve `[]` silencioso: se todos falharem, `attempts` diz o que
 * aconteceu em cada um, com motivo e duração. Falha visível, sempre — foi a
 * ausência disso que deixou 45 monitores GDELT mudos por semanas.
 */
export async function runCascade(
  query: string,
  steps: CascadeStep[],
): Promise<CascadeReport> {
  const t0 = Date.now()
  const attempts: FetchOutcome<RawArticle>[] = []

  for (const step of steps) {
    if (!step.available()) {
      attempts.push({
        kind: "skipped",
        provider: step.provider,
        reason: "not_configured",
      })
      continue
    }

    const budget = await providerBudget(step.provider)
    const cost = step.cost ?? 1
    if (budget.remaining < cost) {
      attempts.push({ kind: "skipped", provider: step.provider, reason: "budget" })
      continue
    }

    const outcome = await runAdapter<RawArticle>(step.provider, step.run)
    attempts.push(outcome)

    if (outcome.kind === "ok") {
      return {
        query,
        servedBy: outcome.provider,
        items: outcome.items,
        attempts,
        totalMs: Date.now() - t0,
        exhausted: false,
      }
    }

    // `empty` ENCERRA a cascata: a fonte respondeu e não há nada. Tentar o
    // próximo provedor gastaria cota para receber o mesmo zero.
    if (outcome.kind === "empty") {
      return {
        query,
        servedBy: outcome.provider,
        items: [],
        attempts,
        totalMs: Date.now() - t0,
        exhausted: false,
      }
    }

    // `quota` e `error` → segue para o próximo degrau.
  }

  return {
    query,
    servedBy: null,
    items: [],
    attempts,
    totalMs: Date.now() - t0,
    exhausted: attempts.some((a) => a.kind === "quota"),
  }
}

/** Resumo legível da trilha — vai para ingest_logs.message. */
export function describeAttempts(report: CascadeReport): string {
  const trilha = report.attempts
    .map((a) => {
      switch (a.kind) {
        case "ok":
          return `${a.provider}=ok(${a.items.length}/${a.ms}ms)`
        case "empty":
          return `${a.provider}=vazio(${a.ms}ms)`
        case "quota":
          return `${a.provider}=COTA`
        case "error":
          return `${a.provider}=erro:${a.detail.slice(0, 40)}`
        case "skipped":
          return `${a.provider}=pulado(${a.reason})`
      }
    })
    .join(" → ")
  return report.servedBy
    ? `${trilha} | servido por ${report.servedBy}`
    : `${trilha} | NENHUM PROVEDOR ENTREGOU${report.exhausted ? " (cota esgotada)" : ""}`
}
