/**
 * Normalização de nomes para conciliação e busca (Módulo Mestre v2 §6).
 * Nome de exibição é SEMPRE preservado; normalização é só para matching.
 */

/** Remove acentos (NFD) — sem dependência de extensão do Postgres. */
export function unaccent(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "")
}

/** lower + sem acento + colapsa espaços. Preserva +, & e / significativos. */
export function searchKey(s: string): string {
  return unaccent(s)
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
}

/** Chave estrita: remove também pontuação para pegar variações de grafia. */
export function strictKey(s: string): string {
  return searchKey(s).replace(/[^a-z0-9+ ]/g, "").replace(/\s+/g, " ").trim()
}

/** Slug compatível com o padrão do repo (lib/utils slugify). */
export function slugKey(s: string): string {
  return strictKey(s).replace(/\+/g, "").trim().replace(/ /g, "-")
}

/** Todas as chaves de matching de um nome. */
export function nameKeys(s: string): {
  raw: string
  search: string
  strict: string
  slug: string
} {
  return { raw: s.trim(), search: searchKey(s), strict: strictKey(s), slug: slugKey(s) }
}

/** Similaridade Jaccard por tokens (0..1) — para sugerir candidatos, nunca para auto-merge. */
export function tokenSimilarity(a: string, b: string): number {
  const ta = new Set(strictKey(a).split(" ").filter(Boolean))
  const tb = new Set(strictKey(b).split(" ").filter(Boolean))
  if (ta.size === 0 || tb.size === 0) return 0
  let inter = 0
  for (const t of ta) if (tb.has(t)) inter++
  return inter / (ta.size + tb.size - inter)
}

/** Um nome é "curto/genérico" quando 1 token ou ≤5 chars úteis. */
export function looksGeneric(s: string): boolean {
  const k = strictKey(s)
  const tokens = k.split(" ").filter(Boolean)
  return tokens.length <= 1 || k.replace(/ /g, "").length <= 5
}
