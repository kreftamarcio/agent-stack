/**
 * VALIDAÇÃO TERRITORIAL — Seção 20 do SYSTEM PROMPT TACOCLIP v3.
 *
 * ── O AFUNILAMENTO MAIS AGRESSIVO DISPONÍVEL ────────────────────────────────
 *
 * A Seção 20 é categórica: "Uma notícia somente pode avançar se o fato estiver
 * relacionado a Santa Catarina." E fecha as saídas fáceis:
 *
 *   "Não basta que: o veículo seja brasileiro; o tema seja parecido; o cliente
 *    atue no mesmo segmento; exista uma palavra relacionada a Santa Catarina em
 *    conteúdo lateral."
 *
 * Este é o único funil de alto impacto que NÃO depende dos perfis de cliente
 * (Seção 7, ainda pendente). Ele roda hoje, sobre os artigos que já estão no
 * banco.
 *
 * ── A ARMADILHA QUE PRECISOU SER RESOLVIDA PRIMEIRO ─────────────────────────
 *
 * Casar nome de município no texto parece trivial. Não é. Dos 79 municípios do
 * catálogo, TRINTA (38%) produzem falso positivo se casados isoladamente:
 *
 *   "Tubarão"    casa com notícia sobre ataque de tubarão
 *   "Videira"    casa com pauta de agricultura
 *   "Palmitos"   casa com gastronomia
 *   "Caçador"    casa com caça
 *   "Sombrio"    é adjetivo
 *   "Penha"      é bairro no Rio E em São Paulo
 *   "Bom Retiro" é bairro de São Paulo
 *   "Mafra"      é cidade em Portugal
 *   "Antônio Carlos" é nome de pessoa e cidade em Minas
 *
 * É o mesmo problema que a Seção 14 aponta para nomes de cliente — "Bugio",
 * "Ponte", "Festival" não podem ser consultados isoladamente. Aqui o problema
 * é idêntico, aplicado a topônimos, e não estava tratado em lugar nenhum.
 *
 * A solução segue a lógica do próprio prompt: nome ambíguo exige CORROBORAÇÃO
 * catarinense no texto. Sem ela, a ORIGEM decide o destino:
 *
 *   · fonte SC catalogada  → revisão humana (Seção 31: localização incerta —
 *     um jornal de Gaspar escrevendo "Gaspar" sem dizer "SC" é plausível)
 *   · fonte externa/desconhecida → descarte AUDITÁVEL (Seção 26), com a
 *     evidência registrada. Sem isso, toda notícia do Brasil com a palavra
 *     "tubarão", "laguna" ou "penha" entraria na fila de revisão da Lu —
 *     o funil produziria exatamente o ruído que existe para eliminar.
 *
 * O descarte auditável + feedback da Seção 34 ("clipping perdido") é a rede de
 * segurança: se um descarte for indevido, ele é recuperável e vira ajuste.
 */

import type { RegionLevel } from "./runtime-context"
import {
  MUNICIPIOS_NO_CATALOGO,
  REGION_LEVEL_MAP,
  R2_MUNICIPIOS,
  type CatalogRegion,
} from "./geographic-matrix"

// ════════════════════════════════════════════════════════════════════════════
// TABELA DE AMBIGUIDADE
// ════════════════════════════════════════════════════════════════════════════
/**
 * Municípios cujo nome NÃO identifica Santa Catarina sozinho.
 *
 * Cada entrada traz o motivo verificável. Não é opinião: ou a palavra existe no
 * português comum, ou o topônimo existe em outra unidade federativa/país, ou o
 * nome segue padrão antroponímico.
 *
 * Ausência desta tabela = o município é considerado inequívoco e pode casar
 * sozinho (Florianópolis, Blumenau, Criciúma, Chapecó, Joinville, Pomerode…).
 */
export const MUNICIPIO_AMBIGUO: Record<string, string> = {
  // Substantivo ou adjetivo comum do português
  Tubarão: "substantivo comum (peixe)",
  Videira: "substantivo comum (planta)",
  Palmitos: "substantivo comum (alimento)",
  Caçador: "substantivo comum",
  Sombrio: "adjetivo comum",
  Maravilha: "substantivo comum",
  Laguna: "substantivo comum",
  Concórdia: "substantivo comum",
  Navegantes: "substantivo comum e bairro de Porto Alegre",

  // Topônimo homônimo fora de SC
  Penha: "bairro no Rio de Janeiro e em São Paulo",
  "Bom Retiro": "bairro de São Paulo",
  Tijucas: "confundível com Tijuca, no Rio de Janeiro",
  Mafra: "cidade em Portugal",
  Orleans: "cidade na França; New Orleans nos EUA",
  Itapiranga: "homônimo no Amazonas",
  Pinhalzinho: "homônimo em São Paulo",
  Curitibanos: "confundível com Curitiba, no Paraná",
  "São José": "homônimo em vários estados",
  "São Joaquim": "homônimo em vários estados",
  "Porto Belo": "topônimo genérico",
  "Rio do Sul": "topônimo genérico",

  // Antropônimo — nome de pessoa
  Gaspar: "nome próprio de pessoa",
  Angelina: "nome próprio de pessoa",
  "Antônio Carlos": "nome de pessoa e cidade em Minas Gerais",
  "Paulo Lopes": "padrão de nome de pessoa",
  "Otacílio Costa": "padrão de nome de pessoa",
  "Correia Pinto": "padrão de nome de pessoa",
  "Governador Celso Ramos": "padrão de nome de pessoa",
  "Leoberto Leal": "padrão de nome de pessoa",

  // Substring de outro município do próprio catálogo
  Camboriú: "substring de Balneário Camboriú",
}

/**
 * Sinais que comprovam Santa Catarina no texto.
 *
 * Instituições entram porque são prova forte e inequívoca: uma matéria que cita
 * a UFSC ou a Alesc está falando de Santa Catarina, mesmo sem nomear município.
 */
const SINAIS_SC: { padrao: RegExp; rotulo: string }[] = [
  { padrao: /\bsanta catarina\b/i, rotulo: "menção ao estado" },
  { padrao: /\bcatarinenses?\b/i, rotulo: "gentílico" },
  { padrao: /(?:^|[\s(,/-])sc(?:$|[\s),./-])/i, rotulo: "sigla SC" },
  {
    padrao: /\b(?:ufsc|udesc|ifsc|celesc|casan|epagri|alesc|tjsc|mpsc|cidasc|badesc|deinfra|sctrilhos)\b/i,
    rotulo: "instituição catarinense",
  },
  {
    padrao: /\b(?:assembleia legislativa de santa catarina|governo (?:de|do estado de) santa catarina|porto de itaja[ií]|porto de imbituba|ceasa\/?sc)\b/i,
    rotulo: "instituição catarinense",
  },
]

// ════════════════════════════════════════════════════════════════════════════
// TIPOS
// ════════════════════════════════════════════════════════════════════════════

/** Seção 36: "Cada trecho de evidência deve possuir no máximo 240 caracteres." */
const MAX_TRECHO = 240

export type CampoTexto = "title" | "description" | "body"

export type EvidenciaTerritorial = {
  municipio: string
  campo: CampoTexto
  trecho: string
  ambiguo: boolean
  /** Motivo da ambiguidade, ou como ela foi resolvida. */
  nota: string
}

export type DecisaoTerritorial =
  /** Vínculo com SC comprovado. Segue no pipeline. */
  | "aceito"
  /** Match ambíguo sem corroboração, ou fonte SC sem município no texto. */
  | "revisao_humana"
  /** Nenhum vínculo com Santa Catarina. Seção 25: -100. */
  | "descartado"

export type VeredictoTerritorial = {
  decisao: DecisaoTerritorial
  /** Campos exigidos literalmente pela Seção 20. */
  source_location: string | null
  fact_location: string | null
  operational_region: RegionLevel | null
  external_source: boolean
  /** Município provável quando a fonte é hiperlocal mas o texto não nomeia. */
  fact_location_hipotese: string | null
  evidence: EvidenciaTerritorial[]
  motivo: string
}

export type ArtigoParaValidar = {
  title: string
  description?: string | null
  body?: string | null
  /** `region` da fonte no CATALOG. null quando a fonte não é catalogada. */
  sourceRegion?: CatalogRegion | null
  /** Cidade da fonte, quando conhecida. */
  sourceCity?: string | null
}

// ════════════════════════════════════════════════════════════════════════════
// CASAMENTO DE TOPÔNIMO
// ════════════════════════════════════════════════════════════════════════════

function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
}

/** Índice município → camada, montado uma vez. */
const MUNICIPIO_NIVEL = new Map<string, RegionLevel>()
for (const [regiao, nomes] of Object.entries(MUNICIPIOS_NO_CATALOGO)) {
  const nivel = REGION_LEVEL_MAP[regiao as CatalogRegion]
  if (nivel === null) continue
  for (const n of nomes) {
    MUNICIPIO_NIVEL.set(n, R2_MUNICIPIOS.includes(n) ? "R2" : nivel)
  }
}

/**
 * Municípios ordenados do nome mais longo para o mais curto.
 *
 * Sem isso, "Camboriú" casaria dentro de "Balneário Camboriú" e o artigo seria
 * atribuído ao município errado — dois municípios distintos, com prefeituras
 * distintas. Mesmo caso de "São Francisco do Sul" e "São Bento do Sul".
 */
const MUNICIPIOS_ORDENADOS = [...MUNICIPIO_NIVEL.keys()].sort(
  (a, b) => b.length - a.length,
)

function recortar(texto: string, indice: number, tamanho: number): string {
  const margem = Math.floor((MAX_TRECHO - tamanho) / 2)
  const ini = Math.max(0, indice - margem)
  const fim = Math.min(texto.length, indice + tamanho + margem)
  return (ini > 0 ? "…" : "") + texto.slice(ini, fim).trim() + (fim < texto.length ? "…" : "")
}

type Ocorrencia = { municipio: string; campo: CampoTexto; trecho: string }

/** Encontra municípios no texto, do nome mais longo para o mais curto. */
function encontrarMunicipios(
  texto: string,
  campo: CampoTexto,
  jaVistos: Set<string>,
): Ocorrencia[] {
  if (!texto) return []
  const norm = normalizar(texto)
  const achados: Ocorrencia[] = []
  // Regiões já consumidas por um nome mais longo — impede match aninhado.
  const consumido: [number, number][] = []

  for (const municipio of MUNICIPIOS_ORDENADOS) {
    if (jaVistos.has(municipio)) continue
    const alvo = normalizar(municipio).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    // Fronteira por classe Unicode, n\u00e3o `\b`: `\b` trata acento como fronteira
    // e faria "I\u00e7ara" casar dentro de outra palavra acentuada.
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${alvo}(?![\\p{L}\\p{N}])`, "gu")
    let m: RegExpExecArray | null
    while ((m = re.exec(norm)) !== null) {
      const ini = m.index
      const fim = ini + m[0].length
      if (consumido.some(([a, b]) => ini >= a && fim <= b)) continue
      consumido.push([ini, fim])
      achados.push({ municipio, campo, trecho: recortar(texto, ini, m[0].length) })
      jaVistos.add(municipio)
      break // uma ocorrência por município por campo basta como evidência
    }
  }
  return achados
}

function detectarSinaisSC(texto: string): string[] {
  const out: string[] = []
  for (const { padrao, rotulo } of SINAIS_SC) {
    if (padrao.test(texto) && !out.includes(rotulo)) out.push(rotulo)
  }
  return out
}

// ════════════════════════════════════════════════════════════════════════════
// O VALIDADOR
// ════════════════════════════════════════════════════════════════════════════

/**
 * Aplica a Seção 20 a um artigo.
 *
 * Ordem de precedência do `fact_location`: título > descrição > corpo, e dentro
 * do mesmo campo, município inequívoco antes de ambíguo. Isso implementa a
 * hierarquia da Seção 25, onde menção no título vale mais que no corpo.
 *
 * NÃO usa a sede do veículo para inferir o fato. A Seção 2 é explícita: "O local
 * da sede do veículo não amplia o território monitorado." Um jornal de
 * Florianópolis noticiando Brasília não produz clipping catarinense.
 */
export function validarTerritorio(artigo: ArtigoParaValidar): VeredictoTerritorial {
  const { title, description, body, sourceRegion, sourceCity } = artigo

  const fonteEhSC = sourceRegion != null // toda region do catálogo é de SC
  const source_location = sourceCity ?? (fonteEhSC ? "Santa Catarina" : null)
  const external_source = !fonteEhSC

  // ── 1. Localiza municípios, campo a campo, na ordem de precedência ────────
  const vistos = new Set<string>()
  const ocorrencias: Ocorrencia[] = [
    ...encontrarMunicipios(title ?? "", "title", vistos),
    ...encontrarMunicipios(description ?? "", "description", vistos),
    ...encontrarMunicipios(body ?? "", "body", vistos),
  ]

  // ── 2. Corroboração catarinense ───────────────────────────────────────────
  const textoInteiro = [title, description, body].filter(Boolean).join(" \n ")
  const sinais = detectarSinaisSC(textoInteiro)
  const inequivocos = ocorrencias.filter((o) => !MUNICIPIO_AMBIGUO[o.municipio])
  // Um município inequívoco no texto corrobora os ambíguos: uma matéria que cita
  // Florianópolis e Tubarão está falando do Tubarão catarinense.
  const temCorroboracao = sinais.length > 0 || inequivocos.length > 0

  const evidence: EvidenciaTerritorial[] = ocorrencias.map((o) => {
    const motivoAmbiguidade = MUNICIPIO_AMBIGUO[o.municipio]
    return {
      municipio: o.municipio,
      campo: o.campo,
      trecho: o.trecho,
      ambiguo: Boolean(motivoAmbiguidade),
      nota: motivoAmbiguidade
        ? temCorroboracao
          ? `ambíguo (${motivoAmbiguidade}) — resolvido por ${sinais[0] ?? "outro município catarinense no texto"}`
          : `ambíguo (${motivoAmbiguidade}) — sem corroboração catarinense`
        : "topônimo inequívoco",
    }
  })

  // ── 3. Decisão ────────────────────────────────────────────────────────────

  // 3a. Município inequívoco → aceito.
  if (inequivocos.length > 0) {
    const escolhido = inequivocos[0]! // length checado acima
    return {
      decisao: "aceito",
      source_location,
      fact_location: escolhido.municipio,
      operational_region: MUNICIPIO_NIVEL.get(escolhido.municipio) ?? null,
      external_source,
      fact_location_hipotese: null,
      evidence,
      motivo: `${escolhido.municipio} identificado em ${escolhido.campo}; topônimo inequívoco.`,
    }
  }

  // 3b. Só municípios ambíguos.
  if (ocorrencias.length > 0) {
    const escolhido = ocorrencias[0]! // length checado acima
    if (temCorroboracao) {
      return {
        decisao: "aceito",
        source_location,
        fact_location: escolhido.municipio,
        operational_region: MUNICIPIO_NIVEL.get(escolhido.municipio) ?? null,
        external_source,
        fact_location_hipotese: null,
        evidence,
        motivo: `${escolhido.municipio} é ambíguo (${MUNICIPIO_AMBIGUO[escolhido.municipio]}), corroborado por ${sinais.join(", ") || "outro município catarinense"}.`,
      }
    }
    // Ambíguo, sozinho, vindo de fonte SC catalogada: localização incerta,
    // mas plausível — Seção 31 manda revisar.
    if (fonteEhSC) {
      return {
        decisao: "revisao_humana",
        source_location,
        fact_location: null,
        operational_region: null,
        external_source: false,
        fact_location_hipotese: escolhido.municipio,
        evidence,
        motivo: `"${escolhido.municipio}" sem corroboração no texto (${MUNICIPIO_AMBIGUO[escolhido.municipio]}), mas a fonte é catarinense catalogada. Localização incerta.`,
      }
    }
    // Ambíguo, sozinho, fonte externa: a palavra não é evidência territorial
    // válida (Seção 20). Descarte AUDITÁVEL — evidência fica registrada.
    return {
      decisao: "descartado",
      source_location,
      fact_location: null,
      operational_region: null,
      external_source,
      fact_location_hipotese: null,
      evidence,
      motivo: `"${escolhido.municipio}" é ${MUNICIPIO_AMBIGUO[escolhido.municipio]} e não há nenhum outro sinal de Santa Catarina no texto. Fonte externa — sem vínculo territorial válido.`,
    }
  }

  // 3c. Nenhum município, mas há sinal de SC no texto.
  if (sinais.length > 0) {
    return {
      decisao: "revisao_humana",
      source_location,
      fact_location: null,
      operational_region: null,
      external_source,
      fact_location_hipotese: null,
      evidence: [],
      motivo: `Vínculo com Santa Catarina por ${sinais.join(", ")}, sem município identificado.`,
    }
  }

  // 3d. Fonte hiperlocal catarinense sem município no texto.
  // A sede NÃO comprova o fato (Seção 2), mas descartar cegamente perderia a
  // cobertura de bairro, que é o núcleo do clipping hiperlocal. Vai para
  // revisão com hipótese declarada COMO hipótese.
  if (fonteEhSC && sourceCity) {
    return {
      decisao: "revisao_humana",
      source_location,
      fact_location: null,
      operational_region: null,
      external_source: false,
      fact_location_hipotese: sourceCity,
      evidence: [],
      motivo: `Fonte sediada em ${sourceCity}, mas o texto não nomeia município nem cita Santa Catarina. Sede não comprova o fato (Seção 2).`,
    }
  }

  // 3e. Nada. Seção 25: "Fato sem vínculo com Santa Catarina -100".
  return {
    decisao: "descartado",
    source_location,
    fact_location: null,
    operational_region: null,
    external_source,
    fact_location_hipotese: null,
    evidence: [],
    motivo: "Nenhum município catarinense, gentílico, sigla ou instituição de SC no texto.",
  }
}

/** Contagem para a auditoria da Seção 38. */
export function resumirVeredictos(vs: VeredictoTerritorial[]) {
  const porDecisao = { aceito: 0, revisao_humana: 0, descartado: 0 }
  const porRegiao = { R1: 0, R2: 0, R3: 0 }
  let ambiguosResolvidos = 0
  for (const v of vs) {
    porDecisao[v.decisao]++
    if (v.operational_region) porRegiao[v.operational_region]++
    if (v.decisao === "aceito" && v.evidence.some((e) => e.ambiguo)) ambiguosResolvidos++
  }
  return {
    total: vs.length,
    porDecisao,
    porRegiao,
    ambiguosResolvidos,
    taxaDescarte: vs.length ? +(porDecisao.descartado / vs.length).toFixed(3) : 0,
  }
}
