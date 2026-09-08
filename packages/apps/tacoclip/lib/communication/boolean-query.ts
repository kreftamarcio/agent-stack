/**
 * Conversor leve de query booleana para busca Postgres/WebSearch.
 * Mantém a sintaxe de monitoramento familiar: ("Marca" OR "Produto") NOT "Ruído".
 * Não executa código do usuário; só normaliza tokens de busca.
 */
export type BooleanQueryPlan = {
  original: string
  websearchQuery: string
  required: string[]
  optional: string[]
  excluded: string[]
}

function quotedTerms(input: string) {
  return Array.from(input.matchAll(/"([^"]+)"/g)).map((m) => m[1].trim()).filter(Boolean)
}

function words(input: string) {
  return input
    .replace(/"[^"]+"/g, " ")
    .replace(/[()]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w && !/^(AND|OR|NOT)$/i.test(w))
}

export function parseBooleanQuery(input: string): BooleanQueryPlan {
  const original = input.trim().slice(0, 500)
  const excluded: string[] = []
  const withoutNot = original.replace(/\bNOT\s+("[^"]+"|[^\s)]+)/gi, (_, term) => {
    excluded.push(String(term).replace(/^"|"$/g, "").trim())
    return " "
  })

  const optional = quotedTerms(withoutNot)
  const required = words(withoutNot)
  const positive = [...optional.map((t) => `"${t}"`), ...required]
  const negative = excluded.map((t) => `-${t.includes(" ") ? `"${t}"` : t}`)
  const websearchQuery = [...positive, ...negative].join(" ").trim() || original

  return { original, websearchQuery, required, optional, excluded }
}

export function matchesBooleanQuery(input: string, title: string, content?: string | null) {
  const plan = parseBooleanQuery(input)
  const haystack = `${title} ${content ?? ""}`.toLowerCase()
  const hasExcluded = plan.excluded.some((term) => haystack.includes(term.toLowerCase()))
  if (hasExcluded) return false
  const positives = [...plan.required, ...plan.optional]
  if (positives.length === 0) return true
  return positives.some((term) => haystack.includes(term.toLowerCase()))
}
