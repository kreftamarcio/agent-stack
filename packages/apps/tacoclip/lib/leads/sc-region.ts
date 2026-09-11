/**
 * Região TACOCLIP — Santa Catarina (Brasil)
 * Hubs, bounding box e queries reais para prospecção autenticada.
 * Atualizado: 2026-07-16
 */

export type ScHub = {
  id: string
  label: string
  region: "grande-fpolis" | "norte" | "vale" | "sul" | "oeste" | "serra"
  lat: number
  lng: number
  /** raio aproximado de zoom Google (13 ≈ cidade) */
  zoom: number
}

/** Centro default (Floripa) — region=br language=pt */
export const DEFAULT_SC_COORDS = {
  lat: -27.5954,
  lng: -48.548,
  region: "br" as const,
  language: "pt" as const,
}

/** Polos econômicos de SC — coords reais (centro) */
export const SC_HUBS: ScHub[] = [
  { id: "floripa", label: "Florianópolis", region: "grande-fpolis", lat: -27.5954, lng: -48.548, zoom: 12 },
  { id: "sao-jose", label: "São José", region: "grande-fpolis", lat: -27.6136, lng: -48.6366, zoom: 13 },
  { id: "palhoca", label: "Palhoça", region: "grande-fpolis", lat: -27.6455, lng: -48.669, zoom: 13 },
  { id: "joinville", label: "Joinville", region: "norte", lat: -26.3045, lng: -48.8487, zoom: 12 },
  { id: "jaragua", label: "Jaraguá do Sul", region: "norte", lat: -26.4851, lng: -49.0713, zoom: 13 },
  { id: "blumenau", label: "Blumenau", region: "vale", lat: -26.9194, lng: -49.0661, zoom: 12 },
  { id: "itajai", label: "Itajaí", region: "vale", lat: -26.9078, lng: -48.6619, zoom: 13 },
  { id: "balneario", label: "Balneário Camboriú", region: "vale", lat: -26.9926, lng: -48.6352, zoom: 13 },
  { id: "brusque", label: "Brusque", region: "vale", lat: -27.0977, lng: -48.9106, zoom: 13 },
  { id: "criciuma", label: "Criciúma", region: "sul", lat: -28.6775, lng: -49.3697, zoom: 12 },
  { id: "tubarao", label: "Tubarão", region: "sul", lat: -28.4713, lng: -49.0144, zoom: 13 },
  { id: "chapeco", label: "Chapecó", region: "oeste", lat: -27.1004, lng: -52.6152, zoom: 12 },
  { id: "concordia", label: "Concórdia", region: "oeste", lat: -27.2339, lng: -52.026, zoom: 13 },
  { id: "lages", label: "Lages", region: "serra", lat: -27.815, lng: -50.326, zoom: 12 },
]

/** Bounding box SC (aprox.) — rejeita resultado fora do estado */
export const SC_BOUNDS = {
  latMin: -29.4,
  latMax: -25.9,
  lngMin: -53.9,
  lngMax: -48.3,
}

export function isInsideSantaCatarina(lat?: number | null, lng?: number | null): boolean {
  if (lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng)) return false
  return (
    lat >= SC_BOUNDS.latMin &&
    lat <= SC_BOUNDS.latMax &&
    lng >= SC_BOUNDS.lngMin &&
    lng <= SC_BOUNDS.lngMax
  )
}

/** Cidades SC (match em endereço) */
export const SC_CITY_MARKERS = [
  "florianópolis",
  "florianopolis",
  "são josé",
  "sao jose",
  "palhoça",
  "palhoca",
  "joinville",
  "blumenau",
  "itajai",
  "itajaí",
  "balneário",
  "balneario",
  "brusque",
  "criciúma",
  "criciuma",
  "tubarão",
  "tubarao",
  "chapecó",
  "chapeco",
  "lages",
  "jaraguá",
  "jaragua",
  "concórdia",
  "concordia",
  "são bento do sul",
  "rio do sul",
  "caçador",
  "cacador",
  "santa catarina",
  " - sc",
  "/sc",
  ", sc",
] as const

/**
 * Queries de COMPRADORES de assessoria/marketing (não concorrentes).
 * Foco: empresas que precisam de imprensa + comunicação em SC.
 */
export const SC_BUYER_QUERIES = [
  "indústria",
  "software",
  "tecnologia",
  "clínica",
  "hospital",
  "universidade",
  "faculdade",
  "construtora",
  "incorporadora",
  "e-commerce",
  "loja online",
  "fintech",
  "cooperativa",
  "associação empresarial",
  "hotel",
  "resort",
  "escola particular",
  "laboratório",
  "startup",
] as const

/** Tipos Google que interessam (compradores) */
export const SC_TARGET_TYPES = [
  "company",
  "corporate office",
  "software company",
  "manufacturer",
  "factory",
  "hospital",
  "medical clinic",
  "clinic",
  "university",
  "school",
  "real estate developer",
  "construction company",
  "hotel",
  "association",
  "financial institution",
  "bank",
  "store",
  "e-commerce",
] as const

/** Concorrentes / ruído — descartar da prospecção de cliente */
export const SC_EXCLUDE_NAME_PATTERNS = [
  /assessoria de imprensa/i,
  /ag[eê]ncia de publicidade/i,
  /ag[eê]ncia de marketing/i,
  /\bag[eê]ncia\b.*\b(digital|publi|comms|comunica)/i,
  /clipping/i,
  /freelancer/i,
  /aut[oô]nomo/i,
  /^loja\s*$/i,
  /^sem nome/i,
  /test(e|ing)?\b/i,
  /lorem ipsum/i,
  /example\.com/i,
] as const

export function addressLooksLikeSC(address?: string | null): boolean {
  if (!address) return false
  const a = address.toLowerCase()
  return SC_CITY_MARKERS.some((m) => a.includes(m))
}

export function getHub(id: string): ScHub | undefined {
  return SC_HUBS.find((h) => h.id === id)
}
