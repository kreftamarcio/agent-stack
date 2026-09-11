/**
 * Carteira TACO — dados informados pela equipe (Módulo Mestre v2 §6).
 * FONTE: carteira ativa (29) + carteira histórica/relacionada conhecida.
 * POLÍTICA: nomes de exibição preservados; nada aqui sobrescreve o banco;
 * itens ambíguos NUNCA são unificados automaticamente.
 */

export type SeedEntityType =
  | "client"
  | "brand"
  | "project"
  | "event"
  | "campaign"
  | "person"
  | "partner"
  | "venue"

export type SeedRecord = {
  name: string
  type: SeedEntityType
  /** Status proposto quando NÃO houver match no banco. Ativos = "active"; histórico = "needs_validation". */
  proposedStatus: "active" | "needs_validation"
  generic?: boolean
  /** Aliases candidatos — nascem SEMPRE como pending (sem evidência ≠ confirmado). */
  aliasCandidates?: string[]
  /** Nomes de outros seeds com possível relação — vira relation pending p/ validação humana. */
  possiblyRelatedTo?: string[]
  cities?: string[]
  notes?: string
}

/** Carteira ativa confirmada pela equipe (29 registros — exibição preservada). */
export const ACTIVE_PORTFOLIO: SeedRecord[] = [
  { name: "Funarte", type: "client", proposedStatus: "active", generic: true, possiblyRelatedTo: ["Noites Funarte"], notes: "Nome institucional nacional — exige contexto (SC/projeto)" },
  { name: "Bugio Casa de Cultura", type: "client", proposedStatus: "active", cities: ["Florianópolis"] },
  { name: "Rede Conecta Saberes", type: "client", proposedStatus: "active" },
  { name: "Fanfarra / Fanfarraia", type: "client", proposedStatus: "active", aliasCandidates: ["Fanfarra", "Fanfarraia"], possiblyRelatedTo: ["Fanfarra da Ponte", "Fanfarrada da Ponte"], notes: "Par ambíguo — validar se Fanfarra≠Fanfarraia e relação com a(s) da Ponte" },
  { name: "Encontros Brincantes", type: "client", proposedStatus: "active" },
  { name: "Mandinga Preta", type: "client", proposedStatus: "active", possiblyRelatedTo: ["Aquilombar-se em Desterro"] },
  { name: "Flávia Aballem", type: "person", proposedStatus: "active", aliasCandidates: ["Flavia Aballem"] },
  { name: "Feira do Livro CSC", type: "event", proposedStatus: "active", aliasCandidates: ["Feira do Livro Colégio Santa Catarina"], possiblyRelatedTo: ["Colégio Santa Catarina"] },
  { name: "Empório Digital", type: "client", proposedStatus: "active", generic: true, possiblyRelatedTo: ["Empório Capella"], notes: "NÃO confundir com Empório Capella" },
  { name: "Jo Rauen", type: "person", proposedStatus: "active", generic: true },
  { name: "Louise Enriconi", type: "person", proposedStatus: "active" },
  { name: "Duo", type: "client", proposedStatus: "active", generic: true, notes: "Nome genérico — busca isolada proibida" },
  { name: "Docelândia", type: "client", proposedStatus: "active", aliasCandidates: ["Docelandia"] },
  { name: "Patrick Produções", type: "client", proposedStatus: "active", aliasCandidates: ["Patrick Producoes"] },
  { name: "Legião Cover Recife", type: "client", proposedStatus: "active", cities: ["Recife"], aliasCandidates: ["Legiao Cover Recife"] },
  { name: "Laura Prêmio", type: "client", proposedStatus: "active", generic: true, aliasCandidates: ["Laura Premio"], notes: "Validar: prêmio, pessoa ou projeto?" },
  { name: "Expoart Top Car 2023", type: "event", proposedStatus: "active" },
  { name: "Digitalismo LPG", type: "client", proposedStatus: "active" },
  { name: "+Cultura SC", type: "client", proposedStatus: "active", generic: true, aliasCandidates: ["Mais Cultura SC"], possiblyRelatedTo: [], notes: "NÃO confundir com 'Cultura SC' genérico" },
  { name: "Site Chris Ribeiro", type: "project", proposedStatus: "active", aliasCandidates: ["Chris Ribeiro"] },
  { name: "Felipe Ribeiro Fisioterapeuta", type: "person", proposedStatus: "active", aliasCandidates: ["Felipe Ribeiro"] },
  { name: "Helton Luiz", type: "person", proposedStatus: "active", generic: true },
  { name: "Filhas de Eva", type: "client", proposedStatus: "active", possiblyRelatedTo: ["Filhas e Filhes de Eva", "Bloco Filhas e Filhes de Eva"], notes: "Validar: alias, nome atualizado ou entidade distinta" },
  { name: "Marcos Pupin", type: "person", proposedStatus: "active", generic: true },
  { name: "Macromaq", type: "client", proposedStatus: "active" },
  { name: "Preto Laufer", type: "person", proposedStatus: "active", generic: true },
  { name: "Ratieri", type: "client", proposedStatus: "active", generic: true },
  { name: "Rivero", type: "client", proposedStatus: "active", generic: true },
  { name: "Noca na Rua", type: "client", proposedStatus: "active", possiblyRelatedTo: ["Casa de Noca Produções"] },
]

/** Carteira histórica/relacionada — comparar com o banco; classificar; NUNCA marcar tudo ativo. */
export const HISTORICAL_PORTFOLIO: SeedRecord[] = [
  // Instituições, empresas, marcas
  { name: "UNICESUSC", type: "client", proposedStatus: "needs_validation" },
  { name: "UNISOCIESC", type: "client", proposedStatus: "needs_validation" },
  { name: "Karsten", type: "brand", proposedStatus: "needs_validation", possiblyRelatedTo: ["Karsten Home Store"] },
  { name: "Karsten Home Store", type: "brand", proposedStatus: "needs_validation", possiblyRelatedTo: ["Karsten"] },
  { name: "Shopping Itaguaçu", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["Shopping Itaguacu"] },
  { name: "Floripa Shopping", type: "client", proposedStatus: "needs_validation" },
  { name: "Colégio Santa Catarina", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["Colegio Santa Catarina"], possiblyRelatedTo: ["Feira do Livro CSC"] },
  { name: "Hospital Veterinário Santa Vida", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["Hospital Veterinario Santa Vida"] },
  { name: "Empório Capella", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["Emporio Capella"], possiblyRelatedTo: ["Empório Digital"] },
  { name: "LIDE SC", type: "client", proposedStatus: "needs_validation" },
  { name: "ActivTrades", type: "client", proposedStatus: "needs_validation" },
  { name: "BeeLegal", type: "client", proposedStatus: "needs_validation" },
  { name: "Solare Imóveis", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["Solare Imoveis"] },
  { name: "Patagonia", type: "brand", proposedStatus: "needs_validation", generic: true },
  { name: "Blue Projects", type: "client", proposedStatus: "needs_validation" },
  { name: "Grupo Abrange", type: "client", proposedStatus: "needs_validation" },
  { name: "Braskem", type: "client", proposedStatus: "needs_validation" },
  { name: "LBV", type: "client", proposedStatus: "needs_validation", generic: true },
  { name: "Havan", type: "client", proposedStatus: "needs_validation" },
  { name: "BRDE", type: "client", proposedStatus: "needs_validation" },
  { name: "Milium", type: "client", proposedStatus: "needs_validation" },
  { name: "Casa Nostra", type: "client", proposedStatus: "needs_validation", generic: true },
  { name: "Sicredi", type: "client", proposedStatus: "needs_validation" },
  { name: "Condor Veículos", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["Condor Veiculos"] },
  { name: "Docile", type: "brand", proposedStatus: "needs_validation" },
  { name: "FCDL/SC", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["FCDL SC"] },
  { name: "Futura Têxtil", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["Futura Textil"] },
  { name: "Puro Verde Kombucha", type: "brand", proposedStatus: "needs_validation" },
  { name: "MMQ Máquinas", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["MMQ Maquinas"] },
  { name: "Studio Estúdio CWB", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["Studio CWB", "Estúdio CWB", "Estudio CWB"] },
  { name: "Broker Online", type: "client", proposedStatus: "needs_validation" },
  { name: "Instituto Cidades Invisíveis", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["Instituto Cidades Invisiveis"], possiblyRelatedTo: ["Bonsai Floripa", "Bonsai Vidigal", "Bonsai Vila Prudente", "Integra Perifa", "Costura Perifa", "Projeto R.U.A."] },
  { name: "AMOCAN", type: "client", proposedStatus: "needs_validation" },
  { name: "Studio F/Wood", type: "client", proposedStatus: "needs_validation", possiblyRelatedTo: ["F/Wood", "Casa Cacupé"] },
  { name: "F/Wood", type: "brand", proposedStatus: "needs_validation", possiblyRelatedTo: ["Studio F/Wood", "Casa Cacupé"] },
  { name: "Casa de Noca Produções", type: "client", proposedStatus: "needs_validation", aliasCandidates: ["Casa de Noca Producoes"], possiblyRelatedTo: ["Noca na Rua"] },
  // Projetos, festivais, eventos, iniciativas culturais
  { name: "Noites Funarte", type: "project", proposedStatus: "needs_validation", possiblyRelatedTo: ["Funarte", "Bugio Casa de Cultura"] },
  { name: "Fanfarrada da Ponte", type: "event", proposedStatus: "needs_validation", possiblyRelatedTo: ["Fanfarra / Fanfarraia", "Fanfarra da Ponte"] },
  { name: "Fanfarra da Ponte", type: "event", proposedStatus: "needs_validation", possiblyRelatedTo: ["Fanfarra / Fanfarraia", "Fanfarrada da Ponte"] },
  { name: "FELABRATION", type: "event", proposedStatus: "needs_validation", possiblyRelatedTo: ["FELABRATION Florianópolis"] },
  { name: "FELABRATION Florianópolis", type: "event", proposedStatus: "needs_validation", aliasCandidates: ["FELABRATION Florianopolis"], possiblyRelatedTo: ["FELABRATION"] },
  { name: "Roda de Timbau Floripa", type: "project", proposedStatus: "needs_validation" },
  { name: "Festival de Cinema de Jaraguá do Sul", type: "event", proposedStatus: "needs_validation", aliasCandidates: ["Festival de Cinema de Jaragua do Sul"] },
  { name: "Festival de Cinema Italiano", type: "event", proposedStatus: "needs_validation" },
  { name: "Aquilombar-se em Desterro", type: "project", proposedStatus: "needs_validation", possiblyRelatedTo: ["Mandinga Preta"] },
  { name: "Casa Cacupé", type: "venue", proposedStatus: "needs_validation", aliasCandidates: ["Casa Cacupe"], possiblyRelatedTo: ["F/Wood", "Studio F/Wood"] },
  { name: "Filhas e Filhes de Eva", type: "project", proposedStatus: "needs_validation", possiblyRelatedTo: ["Filhas de Eva", "Bloco Filhas e Filhes de Eva"] },
  { name: "Bloco Filhas e Filhes de Eva", type: "project", proposedStatus: "needs_validation", possiblyRelatedTo: ["Filhas de Eva", "Filhas e Filhes de Eva"] },
  { name: "Espetáculo Green", type: "project", proposedStatus: "needs_validation", aliasCandidates: ["Espetaculo Green"] },
  { name: "El Sonidero Insurgente", type: "project", proposedStatus: "needs_validation" },
  { name: "R.U.A.", type: "project", proposedStatus: "needs_validation", generic: true, aliasCandidates: ["RUA", "Projeto R.U.A."], possiblyRelatedTo: ["Projeto R.U.A."] },
  { name: "Projeto R.U.A.", type: "project", proposedStatus: "needs_validation", aliasCandidates: ["Projeto RUA"], possiblyRelatedTo: ["R.U.A.", "Instituto Cidades Invisíveis"] },
  { name: "Galeria Mariquinha", type: "venue", proposedStatus: "needs_validation" },
  { name: "Galeria do Mocotó", type: "venue", proposedStatus: "needs_validation", aliasCandidates: ["Galeria do Mocoto"] },
  { name: "Bonsai Floripa", type: "project", proposedStatus: "needs_validation", possiblyRelatedTo: ["Instituto Cidades Invisíveis"] },
  { name: "Bonsai Vidigal", type: "project", proposedStatus: "needs_validation", possiblyRelatedTo: ["Instituto Cidades Invisíveis"] },
  { name: "Bonsai Vila Prudente", type: "project", proposedStatus: "needs_validation", possiblyRelatedTo: ["Instituto Cidades Invisíveis"] },
  { name: "Integra Perifa", type: "project", proposedStatus: "needs_validation", possiblyRelatedTo: ["Instituto Cidades Invisíveis"] },
  { name: "Costura Perifa", type: "project", proposedStatus: "needs_validation", possiblyRelatedTo: ["Instituto Cidades Invisíveis"] },
  // Pessoas
  { name: "Dr. Benjamim Alencar", type: "person", proposedStatus: "needs_validation", aliasCandidates: ["Benjamim Alencar"] },
]

/** Nomes que NUNCA podem ser pesquisados isoladamente (Módulo Mestre v2 §2.4). */
export const GENERIC_NAMES: string[] = [
  "Duo",
  "Rivero",
  "Ratieri",
  "Laura Prêmio",
  "Helton Luiz",
  "Marcos Pupin",
  "Jo Rauen",
  "Preto Laufer",
  "Empório Digital",
  "+Cultura SC",
  "Funarte",
]
