/**
 * QUERIDO DIÁRIO — diários oficiais municipais (Open Knowledge Brasil).
 *
 * API pública, SEM CHAVE, uso livre. Health verificado em 30/07/2026
 * (status healthy, v0.19.0). Docs: https://api.queridodiario.ok.org.br/docs
 *
 * ── POR QUE ESTA FONTE, PARA A TACO ─────────────────────────────────────────
 * Para carteira cultural, o diário oficial publica ANTES da imprensa:
 * resultado de edital, aprovação de projeto, homologação de patrocínio,
 * termo de fomento. Nenhuma API de notícia entrega isso.
 * Medido em 30/07/2026: "Fundação Cultural" em Florianópolis = 2.268 diários.
 *
 * ── CONTRATO DE ERRO (padrão cascata, diferente dos adaptadores antigos) ────
 * · lança erro em HTTP != 200 e falha de rede → runAdapter() classifica em
 *   `quota` (429) ou `error`, e a cascata tenta o próximo degrau;
 * · devolve [] APENAS quando a API respondeu 200 com zero resultados → vira
 *   `empty`, que ENCERRA a cascata (não há o que buscar em outro lugar).
 * Os adaptadores pré-cascata devolvem [] para tudo — foi o achado A1.
 *
 * ── PARÂMETROS CORRETOS (o 500 do Swagger foi size=1000000) ─────────────────
 * excerpt_size=240 casa com o limite de evidência da Seção 36 do prompt v3.
 * size máximo aqui é 50; number_of_excerpts 3. A API rejeita valores absurdos.
 */

type RawArticle = {
  title: string
  url: string
  snippet: string | null
  publishedAt: Date | null
  domain: string
}

/**
 * Códigos IBGE dos 79 municípios do catálogo — TODOS cobertos pelo QD.
 * Resolvidos um a um via GET /cities em 30/07/2026, filtrando
 * state_code === "SC" e territory_name idêntico. Nenhum inventado.
 */
export const QD_TERRITORIES: Record<string, string> = {
  // R1 — Grande Florianópolis
  "Florianópolis": "4205407", "Palhoça": "4211900", "São José": "4216602",
  "Biguaçu": "4202305", "Santo Amaro da Imperatriz": "4215703",
  "Governador Celso Ramos": "4206009", "São Pedro de Alcântara": "4217253",
  "Antônio Carlos": "4201208", "Paulo Lopes": "4212304",
  "São João Batista": "4216305", "Rancho Queimado": "4214300",
  "Alfredo Wagner": "4200705", "Tijucas": "4218004", "Garopaba": "4205704",
  "Canelinha": "4203709", "Nova Trento": "4211504", "Águas Mornas": "4200606",
  "Major Gercino": "4210209", "Angelina": "4200903", "Leoberto Leal": "4209805",
  "São Bonifácio": "4215901", "Anitápolis": "4201109",
  // Norte
  "Joinville": "4209102", "Jaraguá do Sul": "4208906",
  "São Bento do Sul": "4215802", "Mafra": "4210100", "Canoinhas": "4203808",
  "São Francisco do Sul": "4216206", "Araquari": "4201307",
  "Guaramirim": "4206504", "Rio Negrinho": "4215000", "Porto União": "4213609",
  // Vale
  "Blumenau": "4202404", "Itajaí": "4208203", "Balneário Camboriú": "4202008",
  "Brusque": "4202909", "Rio do Sul": "4214805", "Camboriú": "4203204",
  "Navegantes": "4211306", "Penha": "4212502", "Itapema": "4208302",
  "Porto Belo": "4213500", "Bombinhas": "4202453", "Indaial": "4207502",
  "Timbó": "4218202", "Pomerode": "4213203", "Gaspar": "4205902",
  "Ibirama": "4206900", "Ituporanga": "4208500",
  // Sul
  "Criciúma": "4204608", "Tubarão": "4218707", "Araranguá": "4201406",
  "Içara": "4207007", "Imbituba": "4207304", "Laguna": "4209409",
  "Braço do Norte": "4202800", "Orleans": "4211702", "Urussanga": "4219002",
  "Sombrio": "4217709",
  // Oeste
  "Chapecó": "4204202", "Concórdia": "4204301",
  "São Miguel do Oeste": "4217204", "Caçador": "4203006", "Xanxerê": "4219507",
  "Videira": "4219309", "Joaçaba": "4209003", "Maravilha": "4210506",
  "Palmitos": "4212106", "Pinhalzinho": "4212908",
  "São Lourenço do Oeste": "4216909", "Itapiranga": "4208401",
  "Fraiburgo": "4205506", "Curitibanos": "4204806",
  // Serra
  "Lages": "4209300", "São Joaquim": "4216503", "Urubici": "4218905",
  "Bom Retiro": "4202602", "Otacílio Costa": "4211751", "Correia Pinto": "4204558",
}

/** Converte nomes de município do catálogo em territory_ids. Ignora desconhecidos. */
export function territoryIdsFor(municipios: string[]): string[] {
  return municipios.map((m) => QD_TERRITORIES[m]).filter((x): x is string => Boolean(x))
}

const BASE = "https://api.queridodiario.ok.org.br"
/** Seção 36 do prompt v3: evidência tem no máximo 240 caracteres. */
const EXCERPT_SIZE = 240

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null
}

/**
 * Busca menções nos diários oficiais dos municípios dados.
 *
 * `query` com espaço e sem aspas é envolto em aspas — na "simple query string
 * syntax" do OpenSearch, sem aspas os termos viram OR solto ("Fundação
 * Cultural" acharia qualquer "cultural").
 */
export async function fetchQueridoDiario(
  query: string,
  opts?: {
    /** Nomes de município do catálogo (default: Florianópolis). */
    municipios?: string[]
    /** Janela em dias (default 30). */
    sinceDays?: number
    /** Máximo de diários (default 20, teto 50). */
    size?: number
  },
): Promise<RawArticle[]> {
  const municipios = opts?.municipios ?? ["Florianópolis"]
  const ids = territoryIdsFor(municipios)
  if (ids.length === 0) throw new Error(`querido_diario: nenhum municipio conhecido em [${municipios.join(", ")}]`)

  const sinceDays = opts?.sinceDays ?? 30
  const size = Math.min(opts?.size ?? 20, 50)
  const since = new Date(Date.now() - sinceDays * 86_400_000).toISOString().slice(0, 10)
  const q = /\s/.test(query) && !query.includes('"') ? `"${query}"` : query

  const qs = new URLSearchParams({
    querystring: q,
    published_since: since,
    excerpt_size: String(EXCERPT_SIZE),
    number_of_excerpts: "3",
    size: String(size),
    sort_by: "descending_date",
  })
  for (const id of ids) qs.append("territory_ids", id)

  const res = await fetch(`${BASE}/gazettes?${qs}`, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(20_000),
  })
  // Lança com o status na mensagem: 429 vira `quota` no runAdapter (isQuotaSignal).
  if (!res.ok) throw new Error(`querido_diario HTTP ${res.status}`)

  const body: unknown = await res.json()
  if (!isRecord(body) || !Array.isArray(body.gazettes)) {
    throw new Error("querido_diario: shape inesperado — API mudou?")
  }

  const out: RawArticle[] = []
  for (const cru of body.gazettes) {
    if (!isRecord(cru)) continue
    const url = typeof cru.url === "string" ? cru.url : null
    const date = typeof cru.date === "string" ? cru.date : null
    const nome = typeof cru.territory_name === "string" ? cru.territory_name : "?"
    const edicao = typeof cru.edition === "string" ? cru.edition : null
    const extra = cru.is_extra_edition === true
    const excerpts = Array.isArray(cru.excerpts) ? cru.excerpts.filter((e): e is string => typeof e === "string") : []
    if (!url || !date) continue // sem URL ou data não vira registro — Seção 19

    out.push({
      title: `Diário Oficial de ${nome}${edicao ? ` · edição ${edicao}` : ""}${extra ? " (extra)" : ""} · ${date}`,
      url,
      snippet: excerpts[0]?.replace(/\s+/g, " ").trim().slice(0, EXCERPT_SIZE) ?? null,
      // Meio-dia em America/Sao_Paulo: evita o off-by-one de fuso do YYYY-MM-DD.
      publishedAt: new Date(`${date}T12:00:00-03:00`),
      domain: "queridodiario.ok.org.br",
    })
  }
  return out
}

/** Sem chave: configurado por definição. Existe para o padrão do /api/health. */
export function isQueridoDiarioConfigured(): boolean {
  return true
}
