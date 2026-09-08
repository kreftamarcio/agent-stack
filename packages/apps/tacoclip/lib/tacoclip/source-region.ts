/**
 * Resolve a região do catálogo a partir do domínio do artigo (§20).
 *
 * Cobre apenas fontes com `domain` declarado no CATALOG (18 hoje) e não
 * marcadas unsupported. Artigo vindo de agregador (Google News, GDELT etc.)
 * carrega o domínio do PUBLISHER, não da fonte catalogada — cai em null e é
 * tratado como fonte externa. Conservador de propósito: domínio desconhecido
 * NUNCA amplia o território monitorado (§3 — a sede não comprova o fato).
 *
 * "estadual" conta como fonte de SC para o validador territorial
 * (fonteEhSC = sourceRegion != null), mas não vira fact_location — o
 * validador continua exigindo evidência no TEXTO para aceitar.
 */
import { CATALOG } from "@/lib/catalog"
import type { CatalogRegion } from "./geographic-matrix"

function normalizeDomain(d: string): string {
  return d.toLowerCase().replace(/^www\./, "").trim()
}

/** Mapa domínio→região montado uma vez no load do módulo (estático, 0 DB). */
const DOMAIN_REGION: Array<{ domain: string; region: CatalogRegion }> = CATALOG.filter(
  (s) => s.domain && s.status !== "unsupported",
).map((s) => ({ domain: normalizeDomain(s.domain as string), region: s.region }))

/**
 * Região da fonte catalogada dona do domínio, ou null (fonte externa ou
 * desconhecida). Sufixo com ponto cobre www e subdomínios
 * (ex.: "www.ndmais.com.br" e "esportes.ndmais.com.br" → ndmais.com.br).
 */
export function resolveSourceRegion(
  articleDomain: string | null | undefined,
): CatalogRegion | null {
  if (!articleDomain) return null
  const d = normalizeDomain(articleDomain)
  for (const s of DOMAIN_REGION) {
    if (d === s.domain || d.endsWith(`.${s.domain}`)) return s.region
  }
  return null
}
