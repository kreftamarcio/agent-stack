// Catálogo completo de fontes de Santa Catarina (Seção 4 do briefing).
// Adaptadores são por TIPO, nunca por veículo:
//  - rss:               feedUrl conhecido e confiável
//  - google_news_site:  Google News RSS com site:dominio (veículo sem RSS conhecido)
//  - google_news_query: Google News RSS com query livre (cidades, colunistas,
//                       veículos sem domínio confirmado — nunca inventar domínio)
//  - gdelt:             GDELT 2.0 DOC API (sem chave)
//  - google_news13:     RapidAPI google-news13 (RAPIDAPI_KEY)
//  - rich_news:         RapidAPI {count,news[]} texto+imagem (RAPIDAPI_RICHNEWS_HOST)
//  - youtube:           YouTube Data API v3 (YOUTUBE_API_KEY opcional)
//  - bluesky:           Bluesky AT Protocol searchPosts (público, sem chave)
//  - unsupported:       sem API gratuita real — registrado com motivo (honestidade)

export type CatalogSource = {
  slug: string
  name: string
  type:
    | "rss"
    | "google_news_site"
    | "google_news_query"
    | "google_news13"
    | "rich_news"
    | "gdelt"
    | "youtube"
    | "bluesky"
    | "twitter"
    | "unsupported"
  region:
    | "estadual"
    | "grande-fpolis"
    | "norte"
    | "vale"
    | "sul"
    | "oeste"
    | "serra"
  domain?: string
  feedUrl?: string
  query?: string
  isColumnist?: boolean
  status?: "active" | "unsupported"
  statusReason?: string
}

const gq = (q: string) => q // query livre para Google News RSS

export const REGION_LABELS: Record<string, string> = {
  estadual: "Estadual",
  "grande-fpolis": "Grande Fpolis",
  norte: "Norte",
  vale: "Vale do Itajaí",
  sul: "Sul",
  oeste: "Oeste",
  serra: "Serra",
}

export const CATEGORIES = [
  "política",
  "economia",
  "segurança",
  "saúde",
  "educação",
  "esporte",
  "cultura",
  "clima/desastres",
  "infraestrutura",
  "judiciário",
] as const

export const CATALOG: CatalogSource[] = [
  // ── 4.1 Grandes grupos e portais estaduais ────────────────────────────
  { slug: "nsc-total", name: "NSC Total", type: "google_news_site", region: "estadual", domain: "nsctotal.com.br" },
  { slug: "nd-mais", name: "ND Mais", type: "rss", region: "estadual", domain: "ndmais.com.br", feedUrl: "https://ndmais.com.br/feed/" },
  { slug: "g1-sc", name: "G1 Santa Catarina", type: "rss", region: "estadual", domain: "g1.globo.com", feedUrl: "https://g1.globo.com/rss/g1/sc/santa-catarina/" },
  // Domínio mudou de ricmais.com.br para ric.com.br (confirmado via redirect 200 em 2026-07-25).
  { slug: "ric-mais", name: "RIC Mais", type: "rss", region: "estadual", domain: "ric.com.br", feedUrl: "https://ric.com.br/feed/" },
  { slug: "scc10", name: "SCC10", type: "rss", region: "estadual", domain: "scc10.com.br", feedUrl: "https://scc10.com.br/feed/" },
  { slug: "conecta-sc", name: "Conecta SC", type: "google_news_query", region: "estadual", query: gq('"Conecta SC" Santa Catarina') },
  { slug: "tudo-aqui-sc", name: "Tudo Aqui SC", type: "google_news_query", region: "estadual", query: gq('"Tudo Aqui SC"') },
  { slug: "sc-em-pauta", name: "SC em Pauta", type: "google_news_site", region: "estadual", domain: "scempauta.com.br" },
  { slug: "le-noticias", name: "Lê Notícias", type: "google_news_query", region: "estadual", query: gq('"Lê Notícias" Santa Catarina') },
  // Domínio mudou de sctododia.com.br para sctd.com.br (confirmado via redirect 200 em 2026-07-25).
  { slug: "sctododia", name: "SCTODODIA", type: "rss", region: "estadual", domain: "sctd.com.br", feedUrl: "https://sctd.com.br/feed/" },
  { slug: "portal-4oito", name: "Portal 4oito", type: "google_news_query", region: "estadual", query: gq('"4oito" Santa Catarina notícias') },
  { slug: "acontecendo-aqui", name: "AcontecendoAqui", type: "google_news_query", region: "estadual", query: gq('"Acontecendo Aqui" Santa Catarina') },
  { slug: "floripa-news", name: "Floripa News", type: "google_news_query", region: "estadual", query: gq('"Floripa News"') },
  { slug: "noticias-do-dia", name: "Notícias do Dia", type: "google_news_query", region: "estadual", query: gq('"Notícias do Dia" Santa Catarina') },

  // ── 4.2 Grande Florianópolis ──────────────────────────────────────────
  { slug: "cbn-diario", name: "CBN Diário", type: "google_news_query", region: "grande-fpolis", query: gq('"CBN Diário" Florianópolis') },
  { slug: "radio-guaruja", name: "Rádio Guarujá", type: "google_news_site", region: "grande-fpolis", domain: "radioguaruja.com.br" },
  { slug: "band-sc", name: "Band SC / TVBV", type: "google_news_query", region: "grande-fpolis", query: gq('"Band SC" OR "TVBV" Santa Catarina') },
  { slug: "jornal-palhocense", name: "Jornal Palhocense", type: "google_news_query", region: "grande-fpolis", query: gq('"Jornal Palhocense" Palhoça') },
  { slug: "bigua-news", name: "Biguá News", type: "google_news_query", region: "grande-fpolis", query: gq('"Biguá News" Biguaçu') },
  { slug: "sao-jose-agora", name: "São José Agora", type: "google_news_query", region: "grande-fpolis", query: gq('"São José Agora" Santa Catarina') },

  // ── 4.3 Norte ─────────────────────────────────────────────────────────
  { slug: "joinville-noticias", name: "Joinville Notícias", type: "google_news_query", region: "norte", query: gq('"Joinville Notícias"') },
  { slug: "ocp-news", name: "OCP News", type: "rss", region: "norte", domain: "ocp.news", feedUrl: "https://ocp.news/feed" },
  { slug: "ji-news", name: "JI News (Jaraguá)", type: "google_news_query", region: "norte", query: gq('"JI News" Jaraguá do Sul') },
  { slug: "jaragua-urgente", name: "Jaraguá do Sul Urgente", type: "google_news_query", region: "norte", query: gq('"Jaraguá do Sul Urgente"') },
  { slug: "gazeta-do-norte", name: "A Gazeta do Norte", type: "google_news_query", region: "norte", query: gq('"Gazeta do Norte" Santa Catarina') },
  { slug: "radio-difusora-jaragua", name: "Rádio Difusora Jaraguá", type: "google_news_query", region: "norte", query: gq('"Rádio Difusora" Jaraguá do Sul') },
  { slug: "sao-bento-em-foco", name: "São Bento em Foco", type: "google_news_query", region: "norte", query: gq('"São Bento em Foco"') },

  // ── 4.4 Vale do Itajaí ────────────────────────────────────────────────
  { slug: "o-municipio", name: "O Município (Brusque)", type: "google_news_query", region: "vale", query: gq('"O Município" Brusque') },
  { slug: "camboriu-news", name: "Camboriú News", type: "google_news_query", region: "vale", query: gq('"Camboriú News"') },
  { slug: "clic-camboriu", name: "Clic Camboriú", type: "google_news_query", region: "vale", query: gq('"Clic Camboriú"') },
  { slug: "pagina-3", name: "Página 3 (Balneário)", type: "rss", region: "vale", domain: "pagina3.com.br", feedUrl: "https://pagina3.com.br/feed/" },
  { slug: "radio-guararema", name: "Rádio Guararema (Blumenau)", type: "google_news_query", region: "vale", query: gq('"Rádio Guararema" Blumenau') },
  { slug: "radio-clube-blumenau", name: "Rádio Clube de Blumenau", type: "google_news_query", region: "vale", query: gq('"Rádio Clube" Blumenau') },
  { slug: "blumenews", name: "Blumenews", type: "google_news_query", region: "vale", query: gq('"Blumenews" Blumenau') },
  { slug: "itajai-urgente", name: "Itajaí Urgente", type: "google_news_query", region: "vale", query: gq('"Itajaí Urgente"') },
  { slug: "radio-diplomata", name: "Rádio Diplomata (Brusque)", type: "google_news_query", region: "vale", query: gq('"Rádio Diplomata" Brusque') },

  // ── 4.5 Sul ───────────────────────────────────────────────────────────
  { slug: "engeplus", name: "Engeplus", type: "google_news_site", region: "sul", domain: "engeplus.com.br" },
  { slug: "sul-in-foco", name: "Sul In Foco", type: "google_news_query", region: "sul", query: gq('"Sul In Foco" Santa Catarina') },
  { slug: "portal-litoral-sul", name: "Portal Litoral Sul", type: "google_news_query", region: "sul", query: gq('"Portal Litoral Sul" Santa Catarina') },
  { slug: "radio-ararangua", name: "Rádio Araranguá", type: "google_news_query", region: "sul", query: gq('"Rádio Araranguá"') },
  { slug: "tubarao-news", name: "Tubarão News", type: "google_news_query", region: "sul", query: gq('"Tubarão News"') },
  { slug: "4oito-sul", name: "4oito Sul", type: "google_news_query", region: "sul", query: gq('"4oito" Criciúma OR Tubarão') },
  { slug: "portal-veneza", name: "Portal Veneza", type: "google_news_query", region: "sul", query: gq('"Portal Veneza" Santa Catarina') },
  { slug: "jornal-notisul", name: "Jornal Notisul (Tubarão)", type: "google_news_query", region: "sul", query: gq('"Notisul" Tubarão') },

  // ── 4.6 Oeste ─────────────────────────────────────────────────────────
  { slug: "radio-peperi", name: "Rádio Peperi", type: "google_news_site", region: "oeste", domain: "peperi.com.br" },
  {
    slug: "eder-luiz",
    name: "Portal Éder Luiz",
    type: "unsupported",
    region: "oeste",
    domain: "ederluiz.com",
    status: "unsupported",
    statusReason: "Domínio ederluiz.com fora do ar (DNS não resolve, confirmado em 2026-07-25). Fonte coletava zero notícias silenciosamente.",
  },
  { slug: "lance-noticias", name: "LanceNotícias (Chapecó)", type: "google_news_query", region: "oeste", query: gq('"LanceNotícias" Chapecó') },
  { slug: "chapeco-online", name: "Chapecó Online", type: "google_news_query", region: "oeste", query: gq('"Chapecó Online"') },
  { slug: "clic-rdc", name: "ClicRDC", type: "google_news_query", region: "oeste", query: gq('"ClicRDC"') },
  { slug: "oeste-mais", name: "Oeste Mais", type: "google_news_query", region: "oeste", query: gq('"Oeste Mais" Santa Catarina') },
  { slug: "radio-chapeco", name: "Rádio Chapecó", type: "google_news_query", region: "oeste", query: gq('"Rádio Chapecó"') },
  { slug: "concordia-online", name: "Concórdia Online", type: "google_news_query", region: "oeste", query: gq('"Concórdia Online"') },
  { slug: "portal-sudoeste", name: "Portal Sudoeste", type: "google_news_query", region: "oeste", query: gq('"Portal Sudoeste" Santa Catarina') },

  // ── 4.7 Serra ─────────────────────────────────────────────────────────
  { slug: "correio-lageano", name: "Correio Lageano", type: "rss", region: "serra", domain: "clmais.com.br", feedUrl: "https://clmais.com.br/rss" },
  { slug: "radio-clube-lages", name: "Rádio Clube de Lages", type: "google_news_query", region: "serra", query: gq('"Rádio Clube" Lages') },
  { slug: "serra-catarinense-news", name: "Serra Catarinense News", type: "google_news_query", region: "serra", query: gq('"Serra Catarinense News"') },
  { slug: "sao-joaquim-online", name: "São Joaquim Online", type: "google_news_query", region: "serra", query: gq('"São Joaquim Online"') },

  // ── 4.8 Colunistas e opinião ──────────────────────────────────────────
  { slug: "colunistas-nsc", name: "Colunistas NSC", type: "google_news_query", region: "estadual", isColumnist: true, query: gq("coluna site:nsctotal.com.br") },
  { slug: "colunistas-nd", name: "Colunistas ND", type: "google_news_query", region: "estadual", isColumnist: true, query: gq("coluna site:ndmais.com.br") },
  { slug: "colunistas-scc10", name: "Colunistas SCC10", type: "google_news_query", region: "estadual", isColumnist: true, query: gq("coluna site:scc10.com.br") },
  { slug: "colunistas-sc-em-pauta", name: "Colunistas SC em Pauta", type: "google_news_query", region: "estadual", isColumnist: true, query: gq("coluna site:scempauta.com.br") },
  { slug: "caio-maximiano", name: "Caio Maximiano (SCTODODIA)", type: "google_news_query", region: "estadual", isColumnist: true, query: gq('"Caio Maximiano" site:sctododia.com.br') },
  { slug: "denis-luciano", name: "Denis Luciano (SCTODODIA)", type: "google_news_query", region: "estadual", isColumnist: true, query: gq('"Denis Luciano" site:sctododia.com.br') },
  { slug: "jovem-pan-sc", name: "Jovem Pan News SC", type: "google_news_query", region: "estadual", isColumnist: true, query: gq('"Jovem Pan" Santa Catarina') },

  // ── 4.9 Cobertura de arrasto: Google News por cidade + GDELT ─────────
  ...[
    // Grande Fpolis
    "Florianópolis",
    "Palhoça",
    "São José",
    "Biguaçu",
    "Santo Amaro da Imperatriz",
    "Governador Celso Ramos",
    // Norte
    "Joinville",
    "Jaraguá do Sul",
    "São Bento do Sul",
    "Mafra",
    "Canoinhas",
    "São Francisco do Sul",
    "Araquari",
    "Guaramirim",
    "Rio Negrinho",
    "Porto União",
    // Vale
    "Blumenau",
    "Itajaí",
    "Balneário Camboriú",
    "Brusque",
    "Rio do Sul",
    "Camboriú",
    "Navegantes",
    "Penha",
    "Itapema",
    "Porto Belo",
    "Bombinhas",
    "Indaial",
    "Timbó",
    "Pomerode",
    "Gaspar",
    "Ibirama",
    "Ituporanga",
    // Sul
    "Criciúma",
    "Tubarão",
    "Araranguá",
    "Içara",
    "Imbituba",
    "Laguna",
    "Braço do Norte",
    "Orleans",
    "Urussanga",
    "Sombrio",
    // Oeste
    "Chapecó",
    "Concórdia",
    "São Miguel do Oeste",
    "Caçador",
    "Xanxerê",
    "Videira",
    "Joaçaba",
    "Maravilha",
    "Palmitos",
    "Pinhalzinho",
    "São Lourenço do Oeste",
    "Itapiranga",
    "Fraiburgo",
    "Curitibanos",
    // Serra
    "Lages",
    "São Joaquim",
    "Urubici",
    "Bom Retiro",
    "Otacílio Costa",
    "Correia Pinto",
  ].map((city): CatalogSource => ({
    slug: `gnews-${city.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "-")}`,
    name: `Google News · ${city}`,
    type: "google_news_query",
    region: cityRegion(city),
    query: gq(`"${city}" "Santa Catarina"`),
  })),
  // ── RapidAPI google-news13 (auth) — complementa RSS ─────────────────
  { slug: "gnews13-sc", name: "Google News 13 API · Santa Catarina", type: "google_news13", region: "estadual", query: gq("search:Santa Catarina") },
  { slug: "gnews13-fpolis", name: "Google News 13 API · Florianópolis", type: "google_news13", region: "grande-fpolis", query: gq("search:Florianópolis") },
  { slug: "gnews13-joinville", name: "Google News 13 API · Joinville", type: "google_news13", region: "norte", query: gq("search:Joinville Santa Catarina") },
  { slug: "gnews13-latest-br", name: "Google News 13 API · Últimas BR", type: "google_news13", region: "estadual", query: gq("latest") },
  { slug: "gnews13-business-br", name: "Google News 13 API · Negócios BR", type: "google_news13", region: "estadual", query: gq("business") },

  // Rich news {count,news[]} — ativar quando RAPIDAPI_RICHNEWS_HOST estiver no .env
  { slug: "richnews-sc", name: "Rich News API · Santa Catarina", type: "rich_news", region: "estadual", query: gq("Santa Catarina") },
  { slug: "richnews-fpolis", name: "Rich News API · Florianópolis", type: "rich_news", region: "grande-fpolis", query: gq("Florianópolis") },

  { slug: "gnews-santa-catarina", name: "Google News · Santa Catarina", type: "google_news_query", region: "estadual", query: gq('"Santa Catarina"') },
  { slug: "gnews-sc-governo", name: "Google News · Governo SC", type: "google_news_query", region: "estadual", query: gq('"Governo de Santa Catarina" OR "Governador de Santa Catarina" OR "Assembleia Legislativa de Santa Catarina" OR ALESC') },
  { slug: "gnews-sc-economia", name: "Google News · Economia SC", type: "google_news_query", region: "estadual", query: gq('economia OR indústria OR agronegócio OR exportação "Santa Catarina"') },
  { slug: "gnews-sc-seguranca", name: "Google News · Segurança SC", type: "google_news_query", region: "estadual", query: gq('polícia OR PM OR "corpo de bombeiros" OR crime "Santa Catarina"') },
  { slug: "gnews-sc-clima", name: "Google News · Clima SC", type: "google_news_query", region: "estadual", query: gq('chuva OR temporal OR ciclone OR alagamento OR "defesa civil" "Santa Catarina"') },
  { slug: "gdelt-sc", name: "GDELT · Santa Catarina", type: "gdelt", region: "estadual", query: gq('"Santa Catarina" sourcecountry:BR') },
  { slug: "gdelt-sc-en", name: "GDELT · SC Internacional", type: "gdelt", region: "estadual", query: gq('"Santa Catarina" Brazil') },

  // ── 4.10 Redes sociais (apenas API gratuita real) ─────────────────────
  { slug: "youtube-sc", name: "YouTube · Veículos de SC", type: "youtube", region: "estadual", query: gq("NSC Total OR ND Mais OR RIC Mais OR SCC10 notícias Santa Catarina") },
  { slug: "youtube-nsc", name: "YouTube · NSC TV", type: "youtube", region: "estadual", query: gq('"NSC TV" OR "NSC Notícias" Santa Catarina') },
  { slug: "youtube-ndtv", name: "YouTube · NDTV Record", type: "youtube", region: "estadual", query: gq('"NDTV" OR "ND Mais" Santa Catarina notícias') },
  { slug: "youtube-ric", name: "YouTube · RIC TV", type: "youtube", region: "estadual", query: gq('"RIC TV" OR "RICtv" Santa Catarina') },
  { slug: "youtube-scc", name: "YouTube · SCC SBT", type: "youtube", region: "estadual", query: gq('"SCC SBT" OR "SCC10" Santa Catarina') },
  { slug: "youtube-cbn-diario", name: "YouTube · CBN Diário", type: "youtube", region: "grande-fpolis", query: gq('"CBN Diário" Florianópolis') },
  { slug: "youtube-radios-sc", name: "YouTube · Rádios de SC", type: "youtube", region: "estadual", query: gq('"Rádio Guarujá" OR "Rádio Peperi" OR "Rádio Clube" Santa Catarina ao vivo notícias') },
  { slug: "bluesky-sc", name: "Bluesky · Santa Catarina", type: "bluesky", region: "estadual", query: gq('"Santa Catarina" notícias') },
  { slug: "bluesky-fpolis", name: "Bluesky · Florianópolis", type: "bluesky", region: "grande-fpolis", query: gq('Florianópolis notícias') },
  { slug: "bluesky-joinville", name: "Bluesky · Joinville", type: "bluesky", region: "norte", query: gq('Joinville notícias') },
  { slug: "bluesky-blumenau", name: "Bluesky · Blumenau", type: "bluesky", region: "vale", query: gq('Blumenau notícias') },
  {
    slug: "instagram-sc",
    name: "Instagram (veículos de SC)",
    type: "unsupported",
    region: "estadual",
    status: "unsupported",
    statusReason: "A Graph API do Instagram não oferece leitura gratuita de perfis de terceiros. Sem API gratuita utilizável — não simulamos coleta.",
  },
  {
    slug: "facebook-sc",
    name: "Facebook (veículos de SC)",
    type: "unsupported",
    region: "estadual",
    status: "unsupported",
    statusReason: "A Graph API do Facebook exige app review e não expõe páginas públicas gratuitamente. Sem API gratuita utilizável — não simulamos coleta.",
  },
  {
    slug: "x-twitter-sc",
    name: "X / Twitter · Santa Catarina",
    type: "twitter",
    region: "estadual",
    query: '"Santa Catarina" OR Florianópolis OR Joinville OR Blumenau',
    status: "active",
  },
  {
    slug: "x-twitter-nsc",
    name: "X / Twitter · imprensa SC",
    type: "twitter",
    region: "estadual",
    query: "NSC Total OR ND Mais OR G1 SC OR ALESC",
    status: "active",
  },
  // user_id:… → host twitter-x (tweets + replies). Ex.: Elon 44196397
  {
    slug: "x-twitter-user-sample",
    name: "X / Twitter · conta monitorada (user_id)",
    type: "twitter",
    region: "estadual",
    query: "user_id:44196397",
    status: "active",
  },

  // ── 4.11 Grande Florianópolis — municípios sem fonte dedicada ────────
  // Adicionados em 2026-07-30 após auditoria de cobertura: a Grande
  // Florianópolis era a 2ª região MENOS coberta do sistema (2.897 menções
  // em 14d, contra 7.393 do Vale), apesar de ser a praça-sede da TACO.
  // Causa: apenas 6 dos 22 municípios tinham fonte própria.
  // Validação: todos HTTP 200 no Google News RSS (gratuito, sem chave,
  // sem cota); 1.387 itens disponíveis e não coletados no momento do teste.
  { slug: "gnews-sao-pedro-de-alcantara", name: "Google News · São Pedro de Alcântara", type: "google_news_query", region: "grande-fpolis", query: gq('"São Pedro de Alcântara" "Santa Catarina"') }, // 100 itens / 47 veículos na validação
  { slug: "gnews-antonio-carlos", name: "Google News · Antônio Carlos", type: "google_news_query", region: "grande-fpolis", query: gq('"Antônio Carlos" "Santa Catarina"') }, // 100 itens / 45 veículos na validação
  { slug: "gnews-paulo-lopes", name: "Google News · Paulo Lopes", type: "google_news_query", region: "grande-fpolis", query: gq('"Paulo Lopes" "Santa Catarina"') }, // 100 itens / 44 veículos na validação
  { slug: "gnews-sao-joao-batista", name: "Google News · São João Batista", type: "google_news_query", region: "grande-fpolis", query: gq('"São João Batista" "Santa Catarina"') }, // 100 itens / 43 veículos na validação
  { slug: "gnews-rancho-queimado", name: "Google News · Rancho Queimado", type: "google_news_query", region: "grande-fpolis", query: gq('"Rancho Queimado" "Santa Catarina"') }, // 100 itens / 40 veículos na validação
  { slug: "gnews-alfredo-wagner", name: "Google News · Alfredo Wagner", type: "google_news_query", region: "grande-fpolis", query: gq('"Alfredo Wagner" "Santa Catarina"') }, // 100 itens / 33 veículos na validação
  { slug: "gnews-tijucas", name: "Google News · Tijucas", type: "google_news_query", region: "grande-fpolis", query: gq('"Tijucas" "Santa Catarina"') }, // 100 itens / 33 veículos na validação
  { slug: "gnews-garopaba", name: "Google News · Garopaba", type: "google_news_query", region: "grande-fpolis", query: gq('"Garopaba" "Santa Catarina"') }, // 100 itens / 33 veículos na validação
  { slug: "gnews-canelinha", name: "Google News · Canelinha", type: "google_news_query", region: "grande-fpolis", query: gq('"Canelinha" "Santa Catarina"') }, // 100 itens / 29 veículos na validação
  { slug: "gnews-nova-trento", name: "Google News · Nova Trento", type: "google_news_query", region: "grande-fpolis", query: gq('"Nova Trento" "Santa Catarina"') }, // 100 itens / 27 veículos na validação
  { slug: "gnews-aguas-mornas", name: "Google News · Águas Mornas", type: "google_news_query", region: "grande-fpolis", query: gq('"Águas Mornas" "Santa Catarina"') }, // 100 itens / 37 veículos na validação
  { slug: "gnews-major-gercino", name: "Google News · Major Gercino", type: "google_news_query", region: "grande-fpolis", query: gq('"Major Gercino" "Santa Catarina"') }, // 73 itens / 30 veículos na validação
  { slug: "gnews-angelina", name: "Google News · Angelina", type: "google_news_query", region: "grande-fpolis", query: gq('"Angelina" "Santa Catarina"') }, // 69 itens / 39 veículos na validação
  { slug: "gnews-leoberto-leal", name: "Google News · Leoberto Leal", type: "google_news_query", region: "grande-fpolis", query: gq('"Leoberto Leal" "Santa Catarina"') }, // 49 itens / 30 veículos na validação
  { slug: "gnews-sao-bonifacio", name: "Google News · São Bonifácio", type: "google_news_query", region: "grande-fpolis", query: gq('"São Bonifácio" "Santa Catarina"') }, // 49 itens / 23 veículos na validação
  { slug: "gnews-anitapolis", name: "Google News · Anitápolis", type: "google_news_query", region: "grande-fpolis", query: gq('"Anitápolis" "Santa Catarina"') }, // 47 itens / 29 veículos na validação

  // ── 4.12 Imprensa cultural e hiperlocal da Grande Florianópolis ──────
  // Achado da auditoria: o catálogo cobria os grandes (NSC, ND, G1) mas
  // NÃO a imprensa cultural de Florianópolis — exatamente onde vive a
  // carteira dominante da TACO (Cultura e Eventos). Ao buscar clientes
  // reais (Encontros Brincantes, Bugio Casa de Cultura), apenas 2 dos ~10
  // veículos que os cobrem estavam catalogados.
  { slug: "vipsocial", name: "VipSocial", type: "rss", region: "grande-fpolis", domain: "vipsocial.com.br", feedUrl: "https://vipsocial.com.br/rss.xml" },
  // RSS confirmado por HTTP (23 itens). Cobriu Encontros Brincantes em 30/06/2026.
  { slug: "deolhonailha", name: "Deolhonailha", type: "rss", region: "grande-fpolis", domain: "deolhonailha.com.br", feedUrl: "https://deolhonailha.com.br/feed" },
  // RSS confirmado por HTTP (10 itens). Cobriu Encontros Brincantes (10/06) e Bugio (26/05).
  { slug: "portal-making-of", name: "Portal Making Of", type: "rss", region: "grande-fpolis", domain: "portalmakingof.com.br", feedUrl: "https://portalmakingof.com.br/feed" },
  // RSS confirmado por HTTP (10 itens). Cobriu Bugio Casa de Cultura em 22/04 e 23/07/2026.
  { slug: "informe-floripa", name: "Informe Floripa", type: "rss", region: "grande-fpolis", domain: "informefloripa.com.br", feedUrl: "https://informefloripa.com.br/feed" },
  // RSS confirmado por HTTP (7 itens). Cobriu Encontros Brincantes em 30/06/2026.
  { slug: "imagem-da-ilha", name: "Imagem da Ilha", type: "google_news_query", region: "grande-fpolis", query: gq('"Imagem da Ilha" Florianópolis') },
  // Cobriu "Brincadeiras africanas ganham versão acessível em SC" (10/06/2026).
  { slug: "culturadoria", name: "Culturadoria", type: "google_news_query", region: "grande-fpolis", query: gq('"Culturadoria" Florianópolis OR "Santa Catarina"') },
  // Cobriu Piquenique Literário / Na Pracinha (02/12/2025).
  { slug: "super-transado", name: "Super Transado", type: "google_news_query", region: "grande-fpolis", query: gq('"Super Transado" Florianópolis') },
  // Cobriu chamada nacional do Bugio Casa de Cultura (08/04/2026).
  { slug: "revista-kdea-360", name: "Revista Kdea 360", type: "google_news_query", region: "grande-fpolis", query: gq('"Kdea 360" OR "Revista Kdea" Santa Catarina') },
  // Cobriu "Bibliotecas da Grande Florianópolis recebem jogos africanos" (09/06/2026).
  { slug: "palavra-palhocense", name: "Jornal Palavra Palhocense", type: "google_news_query", region: "grande-fpolis", query: gq('"Palavra Palhocense" Palhoça') },
  // Cobertura cultural da Grande Florianópolis (11/06 e 16/06/2026).
]

function cityRegion(city: string): CatalogSource["region"] {
  const map: Record<string, CatalogSource["region"]> = {
    // Grande Fpolis
    Florianópolis: "grande-fpolis",
    Palhoça: "grande-fpolis",
    "São José": "grande-fpolis",
    Biguaçu: "grande-fpolis",
    "Santo Amaro da Imperatriz": "grande-fpolis",
    "Governador Celso Ramos": "grande-fpolis",
    // Norte
    Joinville: "norte",
    "Jaraguá do Sul": "norte",
    "São Bento do Sul": "norte",
    Mafra: "norte",
    Canoinhas: "norte",
    "São Francisco do Sul": "norte",
    Araquari: "norte",
    Guaramirim: "norte",
    "Rio Negrinho": "norte",
    "Porto União": "norte",
    // Vale
    Blumenau: "vale",
    Itajaí: "vale",
    "Balneário Camboriú": "vale",
    Brusque: "vale",
    "Rio do Sul": "vale",
    Camboriú: "vale",
    Navegantes: "vale",
    Penha: "vale",
    Itapema: "vale",
    "Porto Belo": "vale",
    Bombinhas: "vale",
    Indaial: "vale",
    Timbó: "vale",
    Pomerode: "vale",
    Gaspar: "vale",
    Ibirama: "vale",
    Ituporanga: "vale",
    // Sul
    Criciúma: "sul",
    Tubarão: "sul",
    Araranguá: "sul",
    Içara: "sul",
    Imbituba: "sul",
    Laguna: "sul",
    "Braço do Norte": "sul",
    Orleans: "sul",
    Urussanga: "sul",
    Sombrio: "sul",
    // Oeste
    Chapecó: "oeste",
    Concórdia: "oeste",
    "São Miguel do Oeste": "oeste",
    Caçador: "oeste",
    Xanxerê: "oeste",
    Videira: "oeste",
    Joaçaba: "oeste",
    Maravilha: "oeste",
    Palmitos: "oeste",
    Pinhalzinho: "oeste",
    "São Lourenço do Oeste": "oeste",
    Itapiranga: "oeste",
    Fraiburgo: "oeste",
    Curitibanos: "oeste",
    // Serra
    Lages: "serra",
    "São Joaquim": "serra",
    Urubici: "serra",
    "Bom Retiro": "serra",
    "Otacílio Costa": "serra",
    "Correia Pinto": "serra",
  }
  return map[city] ?? "estadual"
}

// Nomes de veículos usados pela IA para detectar citações cruzadas
export const VEHICLE_NAMES = CATALOG.filter(
  (s) => !s.slug.startsWith("gnews-") && s.type !== "gdelt",
).map((s) => s.name)
