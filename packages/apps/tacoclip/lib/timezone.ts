/**
 * Fuso oficial do TACOCLIP: Brasília / Florianópolis / Santa Catarina.
 * UTC-3 fixo, sem horário de verão (extinto no Brasil desde 2019).
 * Server-side (Vercel) roda em UTC — todo cálculo de "hoje"/"agora" exibido
 * ao usuário ou usado como chave de orçamento diário DEVE passar por aqui.
 */
export const SC_TIMEZONE = "America/Sao_Paulo"

/** "Hoje" no fuso de SC, formato YYYY-MM-DD (chave de orçamento diário, agrupamento por dia). */
export function hojeSC(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: SC_TIMEZONE })
}

/** Data por extenso no fuso de SC (ex.: "sexta-feira, 24 de julho de 2026"). */
export function dataCompletaSC(date: Date = new Date()): string {
  return date.toLocaleDateString("pt-BR", { dateStyle: "full", timeZone: SC_TIMEZONE })
}

/** Data curta no fuso de SC (ex.: "24/07/2026"). */
export function formatDateSC(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleDateString("pt-BR", { timeZone: SC_TIMEZONE })
}

/** Data + hora no fuso de SC (ex.: "24/07/2026, 23:30:00"). */
export function formatDateTimeSC(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleString("pt-BR", { timeZone: SC_TIMEZONE })
}
