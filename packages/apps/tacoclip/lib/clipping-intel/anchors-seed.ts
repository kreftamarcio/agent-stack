/**
 * ZERO-WASTE §7 — Políticas por cliente: âncoras positivas, negativas e
 * contextos, FORNECIDAS PELO MÓDULO da equipe TACO (evidência type=manual).
 * Nada aqui é inventado: só o que o §7 declara explicitamente.
 *
 * Mapeamento p/ colunas de taco_entities (merge ADITIVO, nunca sobrescreve):
 *  cities → target_cities · people → people · projects/orgs → related_organizations
 *  themes → primary_themes · positive → positive_terms · negative → negative_terms
 */
export type ClientAnchorSeed = {
  name: string // officialName exato no grafo
  cities?: string[]
  people?: string[]
  projects?: string[]
  themes?: string[]
  positive?: string[]
  negative?: string[] // homônimos/exclusões determinísticas (→ quarentena, nunca descarte cego)
}

export const CLIENT_ANCHORS: ClientAnchorSeed[] = [
  {
    name: "Funarte",
    cities: ["Florianópolis", "Santa Catarina"],
    projects: ["Noites Funarte", "Bugio Casa de Cultura"],
    themes: ["cultura"],
  },
  {
    name: "Bugio Casa de Cultura",
    cities: ["Florianópolis"],
    projects: ["Noites Funarte"],
    positive: ["Centro", "artistas", "agenda cultural"],
    themes: ["cultura"],
  },
  {
    name: "Rede Conecta Saberes",
    cities: ["Florianópolis"],
    themes: ["direitos humanos", "educação", "comunicação", "cultura", "mobilização social"],
  },
  {
    name: "Fanfarra / Fanfarraia",
    cities: ["Florianópolis"],
    projects: ["Escola Popular da Ponte"],
    themes: ["música", "fanfarra"],
  },
  {
    name: "Encontros Brincantes",
    positive: [
      "jogos de origem africana",
      "acessibilidade",
      "deficiência visual",
      "Achi",
      "Tapatan",
      "Yoté",
      "Gulugufe",
      "Shisima",
      "Tsoro Yematatu",
    ],
    themes: ["educação", "cultura"],
  },
  {
    name: "Mandinga Preta",
    projects: ["Aquilombar-se em Desterro"],
    themes: ["teatro negro", "coletivo afrocentrado"],
  },
  { name: "Flávia Aballem", cities: [], themes: [] },
  {
    name: "Feira do Livro CSC",
    cities: ["Florianópolis"],
    projects: ["Colégio Santa Catarina"],
    positive: ["16ª edição", "15ª edição"],
    themes: ["literatura", "educação"],
  },
  {
    name: "Empório Digital",
    negative: ["Empório Capella"], // relação pendente — não inferir
  },
  { name: "Jo Rauen", cities: [], themes: [] },
  { name: "Louise Enriconi", cities: [], themes: [] },
  {
    name: "Duo",
    cities: ["Florianópolis"],
    negative: ["Villa Duo"], // §7.12: não vincular sem evidência
    themes: ["música"],
  },
  {
    name: "Docelândia",
    negative: ["Cajamar", "Prefeitura de Cajamar", "Natal Cajamar Feliz"], // homônimo SP confirmado na amostra
  },
  {
    name: "Patrick Produções",
    negative: ["Espírito Santo", "Pernambuco", "Arcoverde"], // produtoras homônimas detectadas na amostra
  },
  {
    name: "Legião Cover Recife",
    cities: ["Recife"],
    positive: ["Legião Urbana Cover Recife"],
  },
  { name: "Laura Prêmio", cities: [], themes: [] },
  {
    name: "Expoart Top Car 2023",
    negative: ["BMW Top Car", "concessionária Top Car", "Criciúma"], // colisões conhecidas §7.17
    themes: ["evento", "automotivo"],
  },
  {
    name: "Digitalismo LPG",
    positive: ["LPG"],
    negative: ["Centenário do Modernismo"], // exposição FCC — não vincular sem evidência §7.18
  },
  {
    name: "+Cultura SC",
    cities: ["Santa Catarina"],
    themes: ["cultura"],
  },
  {
    name: "Site Chris Ribeiro",
    positive: ["Chris Ribeiro"],
  },
  {
    name: "Felipe Ribeiro Fisioterapeuta",
    positive: ["fisioterapeuta", "fisioterapia"],
  },
  { name: "Helton Luiz", cities: [], themes: [] },
  {
    name: "Filhas de Eva",
    cities: ["Florianópolis"],
    positive: ["Bloco Filhas de Eva", "Carnaval"],
  },
  { name: "Marcos Pupin", cities: [], themes: [] },
  {
    name: "Macromaq",
    cities: ["Santa Catarina"],
    positive: ["Hangcha", "intralogística", "empilhadeiras", "expansão"],
    themes: ["indústria", "logística"],
  },
  { name: "Preto Laufer", cities: [], themes: [] },
  { name: "Ratieri", cities: [], themes: [] },
  {
    name: "Rivero",
    negative: [], // §7.28: bloquear esporte/política estrangeira exige perfil — aguarda enriquecimento
  },
  {
    name: "Noca na Rua",
    cities: ["Florianópolis"],
    positive: ["Rio Tavares"],
    projects: ["Casa de Noca Produções"],
  },
]
