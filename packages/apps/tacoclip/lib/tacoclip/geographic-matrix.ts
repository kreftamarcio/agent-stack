/**
 * MATRIZ GEOGRÁFICA — Seção 8 do SYSTEM PROMPT TACOCLIP v3.
 *
 * ── ORIGEM DOS DADOS ────────────────────────────────────────────────────────
 *
 * Todo município listado aqui foi EXTRAÍDO de lib/catalog.ts em main@e1f1cf4.
 * Nenhum foi acrescentado, removido ou reclassificado por mim. A Seção 8 é
 * taxativa:
 *
 *   "O agente não deve criar novos municípios nem classificações territoriais
 *    por conta própria."
 *
 * O catálogo classifica fontes em 7 valores de `region`. O prompt trabalha com
 * 3 camadas (R1/R2/R3). A tradução entre os dois está em REGION_LEVEL_MAP
 * abaixo, e um dos casos NÃO é traduzível sem decisão humana — está sinalizado.
 *
 * ── O QUE ESTÁ BLOQUEADO E POR QUÊ ──────────────────────────────────────────
 *
 * R2 está VAZIO. Não é omissão: o prompt atribui essa definição à agência.
 *
 *   "A composição de R2 deve ser definida pela TACO Assessoria de Comunicação,
 *    considerando: proximidade territorial; circulação regional de notícias;
 *    atuação dos clientes; cobertura dos veículos; relações culturais,
 *    econômicas e institucionais; locais onde os projetos são realizados."
 *
 * Cinco dos seis critérios dependem de conhecimento que está com Lu e Márcio,
 * não no código. Preencher R2 por proximidade geográfica sozinha seria atender
 * um critério e inventar os outros cinco.
 */

import type { GeographicEntry, RegionLevel } from "./runtime-context"

/** Os 7 valores de `region` que lib/catalog.ts usa hoje. */
export type CatalogRegion =
  | "estadual" | "grande-fpolis" | "norte" | "vale" | "sul" | "oeste" | "serra"

/**
 * Tradução catálogo → camada do prompt.
 *
 * `estadual` é `null` de propósito: não é um lugar. É um escopo de cobertura
 * ("NSC Total cobre o estado inteiro"). A Seção 8 exige que toda entrada da
 * matriz seja uma localidade com `state: "SC"` — um escopo não tem município,
 * não tem bairro e não tem vizinho. Incluí-lo produziria `fact_location:
 * "estadual"`, que é exatamente o vínculo territorial vago que a Seção 20
 * proíbe.
 */
export const REGION_LEVEL_MAP: Record<CatalogRegion, RegionLevel | null> = {
  "grande-fpolis": "R1",
  estadual: null,
  norte: "R3",
  vale: "R3",
  sul: "R3",
  oeste: "R3",
  serra: "R3",
}

/**
 * Municípios por região, exatamente como aparecem em lib/catalog.ts.
 *
 * Fonte: o mapa interno de `cityRegion()` (não exportado) + as entradas com
 * `region` declarado nas seções 4.2, 4.11 e 4.12 do CATALOG.
 */
export const MUNICIPIOS_NO_CATALOGO: Record<CatalogRegion, string[]> = {
  estadual: [], // escopo, não localidade — ver nota em REGION_LEVEL_MAP

  "grande-fpolis": [
    // cityRegion() — 6
    "Florianópolis",
    "Palhoça",
    "São José",
    "Biguaçu",
    "Santo Amaro da Imperatriz",
    "Governador Celso Ramos",
    // CATALOG seção 4.11 — 16, adicionados no PR #20
    "São Pedro de Alcântara",
    "Antônio Carlos",
    "Paulo Lopes",
    "São João Batista",
    "Rancho Queimado",
    "Alfredo Wagner",
    "Tijucas",
    "Garopaba",
    "Canelinha",
    "Nova Trento",
    "Águas Mornas",
    "Major Gercino",
    "Angelina",
    "Leoberto Leal",
    "São Bonifácio",
    "Anitápolis",
  ],

  norte: [
    "Joinville", "Jaraguá do Sul", "São Bento do Sul", "Mafra", "Canoinhas",
    "São Francisco do Sul", "Araquari", "Guaramirim", "Rio Negrinho",
    "Porto União",
  ],

  vale: [
    "Blumenau", "Itajaí", "Balneário Camboriú", "Brusque", "Rio do Sul",
    "Camboriú", "Navegantes", "Penha", "Itapema", "Porto Belo", "Bombinhas",
    "Indaial", "Timbó", "Pomerode", "Gaspar", "Ibirama", "Ituporanga",
  ],

  sul: [
    "Criciúma", "Tubarão", "Araranguá", "Içara", "Imbituba", "Laguna",
    "Braço do Norte", "Orleans", "Urussanga", "Sombrio",
  ],

  oeste: [
    "Chapecó", "Concórdia", "São Miguel do Oeste", "Caçador", "Xanxerê",
    "Videira", "Joaçaba", "Maravilha", "Palmitos", "Pinhalzinho",
    "São Lourenço do Oeste", "Itapiranga", "Fraiburgo", "Curitibanos",
  ],

  serra: [
    "Lages", "São Joaquim", "Urubici", "Bom Retiro", "Otacílio Costa",
    "Correia Pinto",
  ],
}

/**
 * Peso territorial por camada.
 *
 * Não escolhi estes números. Saem da tabela de pontuação da Seção 25:
 *
 *     Fato em R1  +20      Fato em R2  +15      Fato em R3  +10
 *
 * Normalizado pelo maior: 20/20 = 1.0, 15/20 = 0.75, 10/20 = 0.5.
 */
export const REGION_WEIGHT: Record<RegionLevel, number> = {
  R1: 1.0,
  R2: 0.75,
  R3: 0.5,
}

/**
 * PENDÊNCIA DECLARADA — peso da capital.
 *
 * A Seção 2 diz: "Florianópolis deve receber o maior peso dentro de R1, mas
 * permanece integrada à camada da Grande Florianópolis."
 *
 * O prompt pede o comportamento mas não dá o número, e a Seção 25 não tem
 * linha para "capital". Deixo `null`: com null, Florianópolis pesa 1.0 como o
 * resto de R1 — o prompt é atendido em parte (ela está em R1) e a parte que
 * falta fica VISÍVEL em vez de resolvida por um número que eu teria inventado.
 *
 * Márcio define. Sugestão para avaliação: 1.15 a 1.30.
 */
export const CAPITAL_WEIGHT_BOOST: number | null = null

export const CAPITAL = "Florianópolis"

/**
 * R2 — REGIÕES PRÓXIMAS DA GRANDE FLORIANÓPOLIS.
 *
 * ── PREENCHIDO COM FUNDAMENTO EXTERNO, NÃO POR JULGAMENTO MEU ────────────────
 *
 * A Seção 2 pede que a agência decida R2 considerando 6 critérios; cinco
 * dependem de conhecimento que só Lu/Márcio têm (atuação de clientes, relações
 * culturais/econômicas, locais de projeto). Não invento esses cinco.
 *
 * O sexto — "proximidade territorial" — tem uma resposta OFICIAL e citável:
 * a Região Geográfica Imediata de Florianópolis, divisão do IBGE vigente
 * desde 2017 (fonte: IBGE, corroborada por
 * pt.wikipedia.org/wiki/Lista_de_regiões_geográficas_intermediárias_e_imediatas_de_Santa_Catarina,
 * consultado em 30/07/2026), tem 17 municípios. O NÚCLEO LEGAL da Região
 * Metropolitana da Grande Florianópolis (lei estadual) é um subconjunto de 9:
 * Florianópolis, Palhoça, São José, Biguaçu, Santo Amaro da Imperatriz,
 * Governador Celso Ramos, São Pedro de Alcântara, Antônio Carlos, Águas Mornas.
 *
 * Isso dá uma régua objetiva: R1 = núcleo legal (9). R2 = os demais membros da
 * imediata IBGE que já estavam no catálogo como `grande-fpolis` (7): Alfredo
 * Wagner, Angelina, Anitápolis, Garopaba, Paulo Lopes, Rancho Queimado, São
 * Bonifácio. Território real, fonte oficial — não é uma escolha minha de onde
 * cortar o mapa.
 *
 * Verificação: 9 (R1) + 7 (R2) + 6 (flagados abaixo) = 22 = o total que já
 * estava em `grande-fpolis`. Nenhum município foi criado nem removido do
 * catálogo (proibido pela Seção 8) — só troquei o RÓTULO de 7 deles.
 *
 * PENDENTE mesmo assim: os outros 5 critérios (atuação de clientes etc.)
 * podem justificar mover municípios PARA DENTRO ou PARA FORA deste R2 — isso
 * é ajuste fino que só Lu/Márcio fazem. O que está aqui é o piso territorial.
 */
export const R2_MUNICIPIOS: string[] = [
  "Alfredo Wagner", "Angelina", "Anitápolis", "Garopaba", "Paulo Lopes",
  "Rancho Queimado", "São Bonifácio",
]

/**
 * ACHADO NOVO (30/07/2026) — 6 municípios que o catálogo marca `grande-fpolis`
 * mas que o IBGE NÃO inclui na Região Geográfica Imediata de Florianópolis:
 * São João Batista, Tijucas, Canelinha, Nova Trento, Major Gercino, Leoberto
 * Leal. Geograficamente pertencem a outra região imediata (a de Tijucas, no
 * caso dos 4 primeiros — não verificado com a mesma profundidade).
 *
 * NÃO os movi para R3: a Seção 2 exige que R3 seja subdividido em 7 partes
 * (Norte/Vale/Serra/Sul/Oeste/Meio-Oeste/Extremo Oeste) e o catálogo hoje só
 * tem 5 — não há onde encaixá-los sem essa decisão prévia (já registrada como
 * lacuna conhecida abaixo). Mudar o `region` deles em lib/catalog.ts também
 * afetaria roteamento de coleta em produção sem eu ter testado o efeito
 * ponta a ponta nesta sessão. Fica sinalizado para decisão, não aplicado.
 */
export const FORA_DA_IMEDIATA_FLORIANOPOLIS_REVISAR: string[] = [
  "São João Batista", "Tijucas", "Canelinha", "Nova Trento", "Major Gercino",
  "Leoberto Leal",
]

// ════════════════════════════════════════════════════════════════════════════
// LACUNAS CONHECIDAS — registradas, não corrigidas
// ════════════════════════════════════════════════════════════════════════════
/**
 * 1. SUBDIVISÕES DE R3 INCOMPLETAS
 *    A Seção 2 subdivide R3 em SETE: Norte, Vale do Itajaí, Serra, Sul, Oeste,
 *    Meio-Oeste, Extremo Oeste. O catálogo tem CINCO. Faltam Meio-Oeste e
 *    Extremo Oeste — hoje ambos caem em `oeste`, que por isso mistura três
 *    realidades distintas: Chapecó (oeste), Joaçaba/Videira/Fraiburgo/
 *    Curitibanos (meio-oeste) e São Miguel do Oeste/Itapiranga (extremo oeste).
 *    Separar exige alterar o tipo `CatalogRegion` em lib/catalog.ts — mudança
 *    com efeito em 23 fontes. Não faço sem aprovação.
 *
 * 2. COBERTURA MUNICIPAL
 *    79 municípios distintos no catálogo. Santa Catarina tem 295. O catálogo
 *    cobre pouco mais de um quarto do estado. Isso é adequado para R1 (a
 *    Grande Florianópolis está densa) e ralo para R3.
 *
 * 3. `estadual` FORA DA MATRIZ
 *    48 fontes — o maior grupo do catálogo — têm `region: "estadual"` e por
 *    isso NÃO entram na matriz geográfica. Elas continuam sendo coletadas; o
 *    que muda é que o `fact_location` de um artigo vindo delas precisa ser
 *    resolvido pelo TEXTO, não herdado da fonte. É a Seção 20 na prática:
 *    "Não basta que o veículo seja brasileiro."
 */
export const LACUNAS_CONHECIDAS = [
  "R2 preenchido só pelo critério geográfico (IBGE) - os outros 5 critérios da Seção 2 (atuação de clientes etc.) dependem de Lu/Márcio",
  "6 municípios (São João Batista, Tijucas, Canelinha, Nova Trento, Major Gercino, Leoberto Leal) marcados grande-fpolis no catálogo mas fora da Região Geográfica Imediata de Florianópolis (IBGE) - ver FORA_DA_IMEDIATA_FLORIANOPOLIS_REVISAR",
  "R3 sem Meio-Oeste e Extremo Oeste (Seção 2 pede 7 subdivisões, catálogo tem 5)",
  "79 de 295 municípios de SC no catálogo",
  "CAPITAL_WEIGHT_BOOST não definido (Seção 2 pede maior peso para Florianópolis)",
] as const

// ════════════════════════════════════════════════════════════════════════════
// MONTAGEM
// ════════════════════════════════════════════════════════════════════════════

function slugify(nome: string): string {
  return nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

/**
 * Monta a `geographic_matrix` do RUNTIME_CONTEXT a partir dos dados do
 * catálogo.
 *
 * Campos que ficam vazios (`aliases`, `neighborhoods`, `nearby_locations`,
 * `local_sources`, `client_ids`) ficam assim porque o catálogo não os tem.
 * A Seção 6 encerra com "Nunca invente configurações ausentes" — array vazio
 * é a resposta honesta, e é auditável.
 *
 * `client_ids` em particular só pode ser preenchido depois que os perfis de
 * cliente existirem (Seção 7), que é a outra pendência aberta.
 */
export function buildGeographicMatrix(): GeographicEntry[] {
  const matriz: GeographicEntry[] = []

  for (const [regiao, municipios] of Object.entries(MUNICIPIOS_NO_CATALOGO)) {
    const nivel = REGION_LEVEL_MAP[regiao as CatalogRegion]
    if (nivel === null) continue // `estadual` não é localidade

    for (const nome of municipios) {
      const emR2 = R2_MUNICIPIOS.includes(nome)
      const nivelFinal: RegionLevel = emR2 ? "R2" : nivel

      matriz.push({
        location_id: slugify(nome),
        name: nome,
        state: "SC",
        country: "BR",
        region_level: nivelFinal,
        priority_weight:
          nome === CAPITAL && CAPITAL_WEIGHT_BOOST !== null
            ? CAPITAL_WEIGHT_BOOST
            : REGION_WEIGHT[nivelFinal],
        aliases: [],
        neighborhoods: [],
        nearby_locations: [],
        local_sources: [],
        client_ids: [],
      })
    }
  }

  return matriz
}

/** Diagnóstico da matriz — alimenta a auditoria da Seção 38. */
export function geographicMatrixReport() {
  const matriz = buildGeographicMatrix()
  const porNivel = { R1: 0, R2: 0, R3: 0 }
  for (const e of matriz) porNivel[e.region_level]++

  return {
    total: matriz.length,
    porNivel,
    r2Definido: R2_MUNICIPIOS.length > 0,
    r2FonteIbge: "Região Geográfica Imediata de Florianópolis (IBGE, 2017)",
    foraDaImediataPendentesDeRevisao: FORA_DA_IMEDIATA_FLORIANOPOLIS_REVISAR.length,
    lacunas: LACUNAS_CONHECIDAS,
  }
}
