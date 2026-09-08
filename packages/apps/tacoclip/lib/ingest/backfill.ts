/**
 * BACKFILL DE 6 MESES DA CARTEIRA — coleta retroativa por cliente.
 *
 * POR QUE EXISTE: o TacoClip nasceu em 16/07/2026 e as fontes só entregam o
 * presente (RSS = ~10 posts mais recentes; ingest diário = daqui pra frente).
 * Notícia de cliente publicada ANTES disso nunca entrou no banco — caso real:
 * "Noites da Funarte" (Bugio Casa de Cultura, Portal Making Of, 22/04/2026).
 * Nenhum funil encontra o que a coleta nunca guardou. Este módulo puxa o
 * passado, na ordem territorial do produto.
 *
 * DUAS FASES:
 *
 *  FASE WP — arquivo COMPLETO das 4 fontes culturais da Grande Florianópolis
 *  que são WordPress (portalmakingof, vipsocial, deolhonailha, informefloripa):
 *  pagina /wp-json/wp/v2/posts?after=<6 meses> até esgotar. É arquivo integral,
 *  não amostra.
 *
 *  FASE GNEWS — varredura retroativa por CLIENTE via Google News RSS com
 *  janelas mensais (operadores after:/before: na query), em 5 passadas na
 *  ordem territorial exigida:
 *    P1  "<cliente>" Florianópolis
 *    P2  "<cliente>" + municípios da Grande Florianópolis
 *    P3  "<cliente>" + regiões próximas (R2 — IBGE, geographic-matrix)
 *    P4  "<cliente>" "Santa Catarina"
 *    P5  "<cliente>" sozinho — SÓ para nome distintivo (multi-palavra ou ≥8
 *        chars, nunca genérico): pega matéria que não nomeia cidade no texto.
 *  Dedup entre passadas é o mesmo do ingest (hash título+domínio) — a passada
 *  posterior não duplica o que a anterior achou.
 *
 * LIMITE HONESTO: Google News RSS devolve até ~100 itens por consulta e não
 * garante arquivo perfeito de meses antigos — é o melhor arquivo GRATUITO
 * disponível (janela mensal minimiza o corte). A fase WP, essa sim, é
 * completa para as 4 fontes culturais.
 *
 * EXECUÇÃO: fatiada para o teto de 60s do Hobby. Cada chamada processa até
 * `maxFetches` consultas dentro de `budgetMs` e devolve `nextCursor` — o
 * chamador (scripts/backfill-6m.cjs) repete até done=true. Idempotente:
 * re-rodar não duplica nada (onConflictDoNothing em dedup_hash).
 *
 * Grava articles com o MESMO shape do ingest (run.ts): sourceId, title, url,
 * snippet, publishedAt, domain, dedupHash — análise/funil/materialização
 * tratam o backfill como qualquer artigo.
 */
import { and, eq, isNull } from "drizzle-orm"
import { db } from "@/lib/db"
import { sources, articles, ingestLogs, clippingMonitors } from "@/lib/db/schema"
import { tacoEntities } from "@/lib/db/schema-intel"
import { parseBooleanQuery } from "@/lib/communication/boolean-query"
import { R2_MUNICIPIOS } from "@/lib/tacoclip/geographic-matrix"
import { resolveOrganization } from "@/lib/clipping-intel/reconcile"
import { ensureSeeded, dedupHash } from "./run"
import { fetchGoogleNewsQuery, RawArticleSchema, type RawArticle } from "./adapters"

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// ── Fontes WordPress com arquivo paginável (slugs do CATALOG, seção 4.12) ──
const WP_BACKFILL_SLUGS = [
  "portal-making-of",
  "vipsocial",
  "deolhonailha",
  "informe-floripa",
] as const

// Núcleo da Grande Florianópolis (R1 legal, geographic-matrix.ts) — sem a
// capital, que tem passada própria (P1).
const GF_MUNICIPIOS = [
  "Grande Florianópolis",
  "São José",
  "Palhoça",
  "Biguaçu",
  "Santo Amaro da Imperatriz",
  "Governador Celso Ramos",
  "São Pedro de Alcântara",
  "Antônio Carlos",
  "Águas Mornas",
]

export type BackfillCursor = {
  phase: "wp" | "gnews"
  /** FASE WP: índice em WP_BACKFILL_SLUGS e página atual. */
  wpIdx: number
  wpPage: number
  /** FASE GNEWS: índice no plano determinístico de consultas. */
  jobIdx: number
}

export const CURSOR_INICIAL: BackfillCursor = { phase: "wp", wpIdx: 0, wpPage: 1, jobIdx: 0 }

export type BackfillTermo = {
  origem: "monitor" | "entidade"
  nome: string
  termo: string
  generico: boolean
  exclusoes: string[]
}

export type BackfillJob = {
  termoIdx: number
  passada: 1 | 2 | 3 | 4 | 5
  /** Janela mensal [after, before) em YYYY-MM-DD. */
  after: string
  before: string
  query: string
}

const q = (t: string) => `"${t}"`
const ymd = (d: Date) => d.toISOString().slice(0, 10)

function janelasMensais(meses: number): Array<{ after: string; before: string }> {
  const out: Array<{ after: string; before: string }> = []
  const now = new Date()
  for (let k = 0; k < meses; k++) {
    const ini = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - k, 1))
    const fim =
      k === 0
        ? new Date(now.getTime() + 86_400_000) // amanhã — inclui hoje
        : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - k + 1, 1))
    out.push({ after: ymd(ini), before: ymd(fim) })
  }
  return out
}

/** Nome distintivo o bastante para a passada P5 (sem qualificador geográfico). */
function distintivo(termo: string, generico: boolean): boolean {
  if (generico) return false
  return termo.includes(" ") || termo.length >= 8
}

/**
 * Termos da carteira: SEMPRE os monitores ativos (clipagem visível) e,
 * opcionalmente, as entidades ativas do funil (`incluirEntidades`).
 * Determinístico: mesma entrada → mesma lista → cursor estável entre fatias.
 */
export async function montarTermos(
  organizationId: string,
  incluirEntidades: boolean,
): Promise<BackfillTermo[]> {
  const termos: BackfillTermo[] = []
  const vistos = new Set<string>()

  const monitores = await db
    .select()
    .from(clippingMonitors)
    .where(
      and(
        eq(clippingMonitors.organizationId, organizationId),
        eq(clippingMonitors.status, "active"),
      ),
    )
    .orderBy(clippingMonitors.name)
  for (const m of monitores) {
    const plan = parseBooleanQuery(m.booleanQuery)
    const positivos = [...plan.required, ...plan.optional].filter((t) => t.length >= 4)
    const exclusoes = plan.excluded.slice(0, 2)
    // Até 2 termos por monitor: nome oficial + primeiro alias — controla o
    // número de consultas sem perder o essencial (dedup pega o resto).
    for (const termo of positivos.slice(0, 2)) {
      const chave = termo.toLowerCase()
      if (vistos.has(chave)) continue
      vistos.add(chave)
      termos.push({ origem: "monitor", nome: m.name, termo, generico: false, exclusoes })
    }
  }

  if (incluirEntidades) {
    const ents = await db
      .select()
      .from(tacoEntities)
      .where(
        and(
          eq(tacoEntities.organizationId, organizationId),
          eq(tacoEntities.status, "active"),
          isNull(tacoEntities.deletedAt),
        ),
      )
      .orderBy(tacoEntities.officialName)
    for (const e of ents) {
      const termo = e.officialName
      if (termo.length < 4) continue
      const chave = termo.toLowerCase()
      if (vistos.has(chave)) continue
      vistos.add(chave)
      termos.push({
        origem: "entidade",
        nome: e.displayName,
        termo,
        generico: e.isGenericName,
        exclusoes: ((e.negativeTerms as string[]) ?? []).slice(0, 2),
      })
    }
  }

  return termos
}

/** Plano determinístico: termo → passadas territoriais → janelas mensais. */
export function montarPlano(termos: BackfillTermo[], meses: number): BackfillJob[] {
  const janelas = janelasMensais(meses)
  const jobs: BackfillJob[] = []
  const gf = `(${GF_MUNICIPIOS.map(q).join(" OR ")})`
  const r2 = `(${R2_MUNICIPIOS.map(q).join(" OR ")})`

  termos.forEach((t, termoIdx) => {
    const excl = t.exclusoes.map((e) => ` -${q(e)}`).join("")
    const passadas: Array<{ passada: BackfillJob["passada"]; base: string }> = [
      { passada: 1, base: `${q(t.termo)} Florianópolis` },
      { passada: 2, base: `${q(t.termo)} ${gf}` },
      { passada: 3, base: `${q(t.termo)} ${r2}` },
      { passada: 4, base: `${q(t.termo)} "Santa Catarina"` },
    ]
    if (distintivo(t.termo, t.generico)) {
      passadas.push({ passada: 5, base: q(t.termo) })
    }
    for (const p of passadas) {
      for (const j of janelas) {
        jobs.push({
          termoIdx,
          passada: p.passada,
          after: j.after,
          before: j.before,
          query: `${p.base}${excl} after:${j.after} before:${j.before}`,
        })
      }
    }
  })
  return jobs
}

// ── Persistência — MESMO shape do ingest (run.ts) ───────────────────────────
async function gravarArtigos(sourceId: number, raw: RawArticle[]): Promise<number> {
  if (raw.length === 0) return 0
  const vistos = new Set<string>()
  const linhas = []
  for (const art of raw) {
    const hash = dedupHash(art.title, art.domain)
    if (vistos.has(hash)) continue
    vistos.add(hash)
    linhas.push({
      sourceId,
      title: art.title,
      url: art.url,
      snippet: art.snippet,
      publishedAt: art.publishedAt,
      domain: art.domain,
      dedupHash: hash,
    })
  }
  if (linhas.length === 0) return 0
  const inseridos = await db
    .insert(articles)
    .values(linhas)
    .onConflictDoNothing({ target: articles.dedupHash })
    .returning({ id: articles.id })
  return inseridos.length
}

/** Fonte contêiner do backfill por termo — status "backfill" fica FORA do
 *  ingest diário (runIngest filtra status=active). */
async function ensureBackfillSource(nome: string): Promise<number> {
  const slug =
    "taco-backfill-" +
    nome
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48)
  const [existing] = await db
    .select({ id: sources.id })
    .from(sources)
    .where(eq(sources.slug, slug))
    .limit(1)
  if (existing) return existing.id
  const [row] = await db
    .insert(sources)
    .values({
      slug,
      name: `Backfill · ${nome}`,
      type: "google_news_query",
      region: "estadual",
      status: "backfill",
      statusReason: "Fonte contêiner da varredura retroativa de 6 meses — não entra no ingest diário.",
    })
    .onConflictDoNothing({ target: sources.slug })
    .returning({ id: sources.id })
  if (row) return row.id
  const [again] = await db
    .select({ id: sources.id })
    .from(sources)
    .where(eq(sources.slug, slug))
    .limit(1)
  return again!.id
}

// ── FASE WP: arquivo completo via REST ──────────────────────────────────────
type WpPost = {
  date?: string
  link?: string
  title?: { rendered?: string }
  excerpt?: { rendered?: string }
}

function limparHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#\d+;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 400)
}

async function fetchWpPage(
  domain: string,
  page: number,
  afterIso: string,
): Promise<WpPost[] | null> {
  const url = `https://${domain}/wp-json/wp/v2/posts?per_page=50&page=${page}&after=${afterIso}&_fields=date,link,title,excerpt`
  const res = await fetch(url, {
    headers: { "user-agent": "tacoclip-backfill/1.0" },
    signal: AbortSignal.timeout(12_000),
  })
  if (res.status === 400) return [] // página além do fim (WP devolve 400)
  if (!res.ok) return null
  const data = (await res.json()) as unknown
  return Array.isArray(data) ? (data as WpPost[]) : null
}

// ── Execução fatiada ────────────────────────────────────────────────────────
export type BackfillSlice = {
  done: boolean
  cursor: BackfillCursor
  nextCursor: BackfillCursor | null
  fase: "wp" | "gnews"
  fetches: number
  encontrados: number
  inseridos: number
  totalJobsGnews: number
  avisos: string[]
}

export async function runBackfillSlice(opts: {
  cursor?: BackfillCursor
  meses?: number
  incluirEntidades?: boolean
  maxFetches?: number
  budgetMs?: number
}): Promise<BackfillSlice> {
  const meses = Math.min(Math.max(opts.meses ?? 6, 1), 12)
  const maxFetches = Math.min(Math.max(opts.maxFetches ?? 18, 1), 40)
  const budgetMs = Math.min(Math.max(opts.budgetMs ?? 40_000, 5_000), 48_000)
  const started = Date.now()

  await ensureSeeded()
  const { org } = await resolveOrganization(null)
  if (!org) throw new Error("organização não resolvida")

  const termos = await montarTermos(org.id, opts.incluirEntidades ?? true)
  const jobs = montarPlano(termos, meses)

  const cursor: BackfillCursor = opts.cursor ?? { ...CURSOR_INICIAL }
  const slice: BackfillSlice = {
    done: false,
    cursor: { ...cursor },
    nextCursor: null,
    fase: cursor.phase,
    fetches: 0,
    encontrados: 0,
    inseridos: 0,
    totalJobsGnews: jobs.length,
    avisos: [],
  }
  const dentroDoOrcamento = () =>
    slice.fetches < maxFetches && Date.now() - started < budgetMs

  // ── FASE WP ──
  const afterIso = `${janelasMensais(meses)[meses - 1]!.after}T00:00:00`
  while (cursor.phase === "wp" && dentroDoOrcamento()) {
    const slug = WP_BACKFILL_SLUGS[cursor.wpIdx]
    if (!slug) {
      cursor.phase = "gnews"
      break
    }
    const [src] = await db
      .select({ id: sources.id, domain: sources.domain, name: sources.name })
      .from(sources)
      .where(eq(sources.slug, slug))
      .limit(1)
    if (!src?.domain) {
      slice.avisos.push(`fonte ${slug} sem domínio no banco — pulada`)
      cursor.wpIdx++
      cursor.wpPage = 1
      continue
    }
    slice.fetches++
    let posts: WpPost[] | null = null
    try {
      posts = await fetchWpPage(src.domain, cursor.wpPage, afterIso)
    } catch (e) {
      posts = null
      slice.avisos.push(
        `${src.domain} p${cursor.wpPage}: ${e instanceof Error ? e.message.slice(0, 80) : "erro"}`,
      )
    }
    if (posts === null) {
      // wp-json bloqueado/fora — registra e segue para a próxima fonte
      await db.insert(ingestLogs).values({
        sourceId: src.id,
        sourceName: `backfill:${src.name}`,
        status: "error",
        message: `wp-json indisponível na página ${cursor.wpPage} — fonte pulada no backfill`,
      })
      cursor.wpIdx++
      cursor.wpPage = 1
      continue
    }
    if (posts.length === 0) {
      cursor.wpIdx++
      cursor.wpPage = 1
      continue
    }
    // ERRO CORRIGIDO NA AUDITORIA DE 31/07: a fase WP montava RawArticle na
    // mão e gravava direto, PULANDO o Zod que valida todo o resto do ingest
    // (RawArticleSchema em adapters.ts). Post com título vazio pós-strip de
    // HTML ou link inválido entraria como lixo no banco. Agora passa pelo
    // MESMO schema do pipeline — item inválido é descartado, não gravado.
    const raw: RawArticle[] = []
    for (const p of posts) {
      if (!p.link || !p.title?.rendered) continue
      const d = p.date ? new Date(p.date) : null
      const candidato = RawArticleSchema.safeParse({
        title: limparHtml(p.title.rendered),
        url: p.link,
        snippet: p.excerpt?.rendered ? limparHtml(p.excerpt.rendered) : null,
        publishedAt: d && !Number.isNaN(d.getTime()) ? d : null,
        domain: src.domain,
      })
      if (candidato.success) raw.push(candidato.data)
    }
    const novos = await gravarArtigos(src.id, raw)
    slice.encontrados += raw.length
    slice.inseridos += novos
    cursor.wpPage++
    await sleep(150)
  }

  // ── FASE GNEWS ──
  if (cursor.phase === "gnews") {
    // Cache de sourceId por termo dentro da fatia
    const srcCache = new Map<number, number>()
    while (cursor.jobIdx < jobs.length && dentroDoOrcamento()) {
      const job = jobs[cursor.jobIdx]!
      const termo = termos[job.termoIdx]!
      let sourceId = srcCache.get(job.termoIdx)
      if (!sourceId) {
        sourceId = await ensureBackfillSource(termo.nome)
        srcCache.set(job.termoIdx, sourceId)
      }
      slice.fetches++
      try {
        const raw = await fetchGoogleNewsQuery(job.query)
        const novos = await gravarArtigos(sourceId, raw)
        slice.encontrados += raw.length
        slice.inseridos += novos
      } catch (e) {
        slice.avisos.push(
          `gnews job ${cursor.jobIdx} (${termo.nome} P${job.passada} ${job.after}): ${
            e instanceof Error ? e.message.slice(0, 80) : "erro"
          }`,
        )
      }
      cursor.jobIdx++
      await sleep(250) // gentileza com o rate limit do Google News RSS
    }
  }

  const acabou = cursor.phase === "gnews" && cursor.jobIdx >= jobs.length
  slice.done = acabou
  slice.nextCursor = acabou ? null : cursor
  slice.fase = cursor.phase

  return slice
}
