/**
 * Regiões prioritárias Brasil — TACOCLIP / TACO Assessoria
 * SC (core) + Sul + principais polos econômicos
 */

export type BrHub = {
  id: string
  label: string
  state: string
  /** grande área */
  macro: "sc" | "sul" | "sudeste" | "centro-oeste" | "nordeste" | "norte"
  lat: number
  lng: number
  zoom: number
}

/** Santa Catarina — núcleo do produto */
export const BR_HUBS_SC: BrHub[] = [
  { id: "floripa", label: "Florianópolis", state: "SC", macro: "sc", lat: -27.5954, lng: -48.548, zoom: 12 },
  { id: "sao-jose", label: "São José", state: "SC", macro: "sc", lat: -27.6136, lng: -48.6366, zoom: 13 },
  { id: "joinville", label: "Joinville", state: "SC", macro: "sc", lat: -26.3045, lng: -48.8487, zoom: 12 },
  { id: "blumenau", label: "Blumenau", state: "SC", macro: "sc", lat: -26.9194, lng: -49.0661, zoom: 12 },
  { id: "itajai", label: "Itajaí", state: "SC", macro: "sc", lat: -26.9078, lng: -48.6619, zoom: 13 },
  { id: "balneario", label: "Balneário Camboriú", state: "SC", macro: "sc", lat: -26.9926, lng: -48.6352, zoom: 13 },
  { id: "criciuma", label: "Criciúma", state: "SC", macro: "sc", lat: -28.6775, lng: -49.3697, zoom: 12 },
  { id: "chapeco", label: "Chapecó", state: "SC", macro: "sc", lat: -27.1004, lng: -52.6152, zoom: 12 },
  { id: "lages", label: "Lages", state: "SC", macro: "sc", lat: -27.815, lng: -50.326, zoom: 12 },
]

/** Sul (PR + RS) — expansão natural da agência */
export const BR_HUBS_SUL: BrHub[] = [
  { id: "curitiba", label: "Curitiba", state: "PR", macro: "sul", lat: -25.4284, lng: -49.2733, zoom: 12 },
  { id: "londrina", label: "Londrina", state: "PR", macro: "sul", lat: -23.3045, lng: -51.1696, zoom: 12 },
  { id: "maringa", label: "Maringá", state: "PR", macro: "sul", lat: -23.4205, lng: -51.9333, zoom: 12 },
  { id: "porto-alegre", label: "Porto Alegre", state: "RS", macro: "sul", lat: -30.0346, lng: -51.2177, zoom: 12 },
  { id: "caxias", label: "Caxias do Sul", state: "RS", macro: "sul", lat: -29.1681, lng: -51.1794, zoom: 12 },
]

/** Principais polos BR (demanda de assessoria / mid-market) */
export const BR_HUBS_TOP: BrHub[] = [
  { id: "sao-paulo", label: "São Paulo", state: "SP", macro: "sudeste", lat: -23.5505, lng: -46.6333, zoom: 11 },
  { id: "campinas", label: "Campinas", state: "SP", macro: "sudeste", lat: -22.9099, lng: -47.0626, zoom: 12 },
  { id: "rio", label: "Rio de Janeiro", state: "RJ", macro: "sudeste", lat: -22.9068, lng: -43.1729, zoom: 12 },
  { id: "bh", label: "Belo Horizonte", state: "MG", macro: "sudeste", lat: -19.9167, lng: -43.9345, zoom: 12 },
  { id: "brasilia", label: "Brasília", state: "DF", macro: "centro-oeste", lat: -15.8267, lng: -47.9218, zoom: 12 },
  { id: "goiania", label: "Goiânia", state: "GO", macro: "centro-oeste", lat: -16.6869, lng: -49.2648, zoom: 12 },
  { id: "recife", label: "Recife", state: "PE", macro: "nordeste", lat: -8.0476, lng: -34.877, zoom: 12 },
  { id: "salvador", label: "Salvador", state: "BA", macro: "nordeste", lat: -12.9777, lng: -38.5016, zoom: 12 },
  { id: "fortaleza", label: "Fortaleza", state: "CE", macro: "nordeste", lat: -3.7172, lng: -38.5433, zoom: 12 },
  { id: "manaus", label: "Manaus", state: "AM", macro: "norte", lat: -3.119, lng: -60.0217, zoom: 12 },
]

export const ALL_BR_HUBS: BrHub[] = [
  ...BR_HUBS_SC,
  ...BR_HUBS_SUL,
  ...BR_HUBS_TOP,
]

export function getBrHub(id: string): BrHub | undefined {
  return ALL_BR_HUBS.find((h) => h.id === id)
}

export function hubsByMacro(macro: BrHub["macro"] | "all"): BrHub[] {
  if (macro === "all") return ALL_BR_HUBS
  return ALL_BR_HUBS.filter((h) => h.macro === macro)
}

/** Queries compradoras (não concorrentes de assessoria) */
export const BR_BUYER_QUERIES = [
  "indústria",
  "software",
  "tecnologia",
  "clínica",
  "hospital",
  "universidade",
  "construtora",
  "incorporadora",
  "hotel",
  "startup",
  "cooperativa",
  "e-commerce",
] as const
