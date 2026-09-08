/**
 * Gerador de consultas em 5 camadas (Módulo Mestre v2 §7, Fase 4 — núcleo).
 *
 * Camadas: 1 identidade · 2 contexto · 3 release · 4 veículo · 5 recuperação.
 * Guarda inviolável: nome genérico NUNCA vira consulta isolada — só combinado
 * com contexto (cidade/projeto/porta-voz/evento/domínio/tema).
 * Cada adaptador de API traduz a intenção para os parâmetros reais do provedor.
 */
import { searchKey, strictKey, unaccent } from "./normalize"

export type EntityQueryProfile = {
  officialName: string
  aliases?: string[]
  isGeneric: boolean
  cities?: string[]
  themes?: string[]
  projects?: string[]
  events?: string[]
  people?: string[] // porta-vozes
  domains?: string[] // veículos/domínios prioritários
  negativeTerms?: string[]
}

export type ReleaseQueryProfile = {
  exactTitle?: string
  reducedTitles?: string[]
  exactPhrases?: string[]
  quoteFragments?: string[]
  uniqueFacts?: string[]
  numbers?: string[]
  locations?: string[]
}

export type QueryFamily = {
  layer: 1 | 2 | 3 | 4 | 5
  familyName: string
  queries: string[]
}

const DEFAULT_REGION_CONTEXTS = ["Florianópolis", "Santa Catarina"]

function quoted(s: string): string {
  const t = s.trim()
  if (!t) return t
  return t.includes(" ") ? `"${t}"` : t
}

function dedupe(qs: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const q of qs) {
    const k = strictKey(q)
    if (!k || seen.has(k)) continue
    seen.add(k)
    out.push(q.trim())
  }
  return out
}

/**
 * Gera as famílias de consulta de uma entidade.
 * Retorna também `suppressed`: consultas que SERIAM geradas mas foram
 * bloqueadas pela guarda de nome genérico (transparência p/ auditoria).
 */
export function buildEntityQueryFamilies(p: EntityQueryProfile): {
  families: QueryFamily[]
  suppressed: string[]
} {
  const suppressed: string[] = []
  const families: QueryFamily[] = []
  const names = [p.officialName, ...(p.aliases ?? [])].filter(Boolean)
  const contexts = [
    ...(p.cities?.length ? p.cities : DEFAULT_REGION_CONTEXTS),
  ]

  // Camada 1 — identidade exata
  const identity: string[] = []
  for (const n of names) {
    if (p.isGeneric) {
      suppressed.push(quoted(n)) // guarda: genérico isolado é proibido
      continue
    }
    identity.push(quoted(n))
  }
  for (const person of p.people ?? []) identity.push(quoted(person))
  for (const proj of p.projects ?? []) identity.push(quoted(proj))
  for (const ev of p.events ?? []) identity.push(quoted(ev))
  if (identity.length) {
    families.push({ layer: 1, familyName: "identidade_exata", queries: dedupe(identity) })
  }

  // Camada 2 — contexto (obrigatória para genéricos; recall extra para os demais)
  const context: string[] = []
  for (const n of names) {
    for (const c of contexts) context.push(`${quoted(n)} ${quoted(c)}`)
    for (const t of p.themes ?? []) context.push(`${quoted(n)} ${t}`)
    for (const proj of p.projects ?? []) context.push(`${quoted(n)} ${quoted(proj)}`)
    for (const person of p.people ?? []) context.push(`${quoted(n)} ${quoted(person)}`)
    for (const ev of p.events ?? []) context.push(`${quoted(n)} ${quoted(ev)}`)
  }
  if (context.length) {
    families.push({ layer: 2, familyName: "contexto", queries: dedupe(context) })
  }

  // Camada 4 — veículo (site:domínio quando o provedor suportar; o adaptador traduz)
  const venue: string[] = []
  for (const d of p.domains ?? []) {
    for (const n of names) {
      venue.push(`${quoted(n)} site:${d}`)
    }
  }
  if (venue.length) {
    families.push({ layer: 4, familyName: "veiculo_prioritario", queries: dedupe(venue) })
  }

  // Camada 5 — recuperação (variações; genérico continua exigindo contexto)
  const recovery: string[] = []
  for (const n of names) {
    const noAccent = unaccent(n)
    if (searchKey(noAccent) !== searchKey(n)) {
      if (p.isGeneric) {
        for (const c of contexts) recovery.push(`${quoted(noAccent)} ${quoted(c)}`)
      } else {
        recovery.push(quoted(noAccent))
      }
    }
  }
  if (recovery.length) {
    families.push({ layer: 5, familyName: "recuperacao_variacoes", queries: dedupe(recovery) })
  }

  return { families, suppressed }
}

/** Camada 3 — consultas derivadas de release (fragmentos e dados exclusivos). */
export function buildReleaseQueryFamily(r: ReleaseQueryProfile): QueryFamily | null {
  const qs: string[] = []
  if (r.exactTitle) qs.push(quoted(r.exactTitle))
  for (const t of r.reducedTitles ?? []) qs.push(quoted(t))
  for (const ph of r.exactPhrases ?? []) qs.push(quoted(ph))
  for (const qf of r.quoteFragments ?? []) qs.push(quoted(qf))
  for (const f of r.uniqueFacts ?? []) qs.push(quoted(f))
  for (const n of r.numbers ?? []) {
    for (const loc of r.locations ?? []) qs.push(`${quoted(n)} ${quoted(loc)}`)
  }
  const queries = dedupe(qs)
  if (!queries.length) return null
  return { layer: 3, familyName: "release_fingerprint", queries }
}

/**
 * Cobertura mínima exigida (§10 do Módulo): toda entidade ativa precisa de
 * ≥2 famílias independentes. Genéricos: camada 2 é obrigatória.
 */
export function coverageGaps(p: EntityQueryProfile): string[] {
  const { families } = buildEntityQueryFamilies(p)
  const gaps: string[] = []
  if (families.length < 2) {
    gaps.push(
      p.isGeneric
        ? "Genérico sem contexto suficiente: cadastre cidade/projeto/porta-voz/domínio para gerar ≥2 famílias."
        : "Menos de 2 famílias de consulta — cadastre contexto (cidade/tema/projeto) ou domínios prioritários.",
    )
  }
  if (p.isGeneric && !families.some((f) => f.layer === 2)) {
    gaps.push("Nome genérico sem NENHUMA consulta contextualizada — bloqueante.")
  }
  return gaps
}
