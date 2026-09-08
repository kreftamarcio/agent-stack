/**
 * MATERIALIZAÇÃO DE CLIPPINGS — versão que varre a tabela INTEIRA.
 *
 * ════════════════════════════════════════════════════════════════════════════
 * O BUG QUE ISTO CORRIGE (medido em 30/07/2026)
 * ════════════════════════════════════════════════════════════════════════════
 *
 * A versão anterior (materializeMonitorClippings em app/actions/communication.ts)
 * fazia:
 *
 *     SELECT ... FROM articles
 *     ORDER BY coalesce(published_at, created_at) DESC
 *     LIMIT <limit>              -- 250 default, 500 no botão, 1000 no admin
 *
 * ...e SÓ DEPOIS filtrava por monitor em JavaScript.
 *
 * Ou seja: pegava os N artigos mais recentes de TODA a tabela e testava esses
 * N contra os monitores. Com 50.349 artigos e ~10.521 entrando por dia:
 *
 *     limit=250   ->  34 minutos de coleta  ->  99,5% da tabela nunca vista
 *     limit=500   ->   1,1 hora             ->  99,0% nunca vista
 *     limit=1000  ->   2,3 horas            ->  98,0% nunca vista
 *
 * Qualquer menção a um cliente com mais de ~2h de idade era INVISÍVEL para a
 * clipagem, permanentemente. Foi por isso que a execução de 30/07 devolveu
 * `matched: 0` mesmo com 7 monitores válidos e 50 mil artigos no banco: os
 * 1.000 artigos mais recentes eram todos de outras fontes, e as menções aos
 * clientes estavam mais atrás na fila.
 *
 * ════════════════════════════════════════════════════════════════════════════
 * A CORREÇÃO: inverter a ordem das operações
 * ════════════════════════════════════════════════════════════════════════════
 *
 * ANTES:  pega os N mais recentes  ->  filtra por cliente em JS
 * AGORA:  filtra por cliente NO BANCO  ->  pega os N melhores DESSE cliente
 *
 * O limite passa a ser POR MONITOR e sobre resultados JÁ FILTRADOS. Cada
 * cliente tem seu próprio orçamento de resultados, e a busca cobre os
 * 50.349 artigos — não os últimos 1.000.
 *
 * ── POR QUE A SEMÂNTICA NÃO MUDA ────────────────────────────────────────────
 *
 * `matchesBooleanQuery` (lib/communication/boolean-query.ts) monta
 * `haystack = título + " " + conteúdo`, passa para minúsculas e faz
 * `haystack.includes(termo)`. O SQL aqui reproduz exatamente isso:
 *
 *     (title || ' ' || coalesce(snippet, '')) ILIKE '%termo%'
 *
 * ILIKE é case-insensitive, igual ao `.toLowerCase()` do JS. E o resultado do
 * SQL ainda passa por `matchesBooleanQuery` no final, como verificação — o SQL
 * só ESTREITA os candidatos (rápido, com índice); o JS confirma com a lógica
 * original, byte a byte. Se o SQL divergir por algum caso não previsto, o JS
 * descarta. Impossível ficar mais permissivo que antes.
 *
 * ── ESCAPE DE WILDCARD ──────────────────────────────────────────────────────
 *
 * Em ILIKE, `%` e `_` são curingas. Um termo de cliente contendo `%` casaria
 * com qualquer coisa. Escapado abaixo — o JS não tem esse problema porque
 * `includes()` é literal, então sem o escape o SQL seria MAIS permissivo que
 * a função original.
 *
 * ── JANELA TEMPORAL ────────────────────────────────────────────────────────
 *
 * `sinceDays` (default 365) filtra por `coalesce(published_at, created_at)`,
 * que é exatamente a expressão indexada pela migração 0009. Sem essa janela a
 * consulta seria Seq Scan puro; com ela, o planner usa
 * `articles_pub_coalesce_desc_idx` para reduzir o conjunto antes do ILIKE.
 */
import { and, desc, eq, gte, or, sql, type SQL } from "drizzle-orm"
import { db } from "@/lib/db"
import { articles, clippingItems, clippingMonitors } from "@/lib/db/schema"
import { matchesBooleanQuery, parseBooleanQuery } from "@/lib/communication/boolean-query"
import { analyzeClippingArticle } from "@/lib/communication/analysis"

/** Escapa curingas de LIKE — sem isto o SQL seria mais permissivo que o JS. */
function escapeLike(termo: string): string {
  return termo.replace(/[\\%_]/g, "\\$&")
}

export type MaterializeResult = {
  monitors: number
  /** Candidatos que o BANCO devolveu (já filtrados por termo). */
  candidatos: number
  /** Candidatos confirmados pela verificação JS. */
  matched: number
  /** Clippings efetivamente gravados (novos; conflito é ignorado). */
  inserted: number
  janelaDias: number
  /** Detalhe por monitor — mostra qual cliente rende e qual está mudo. */
  porMonitor: Array<{
    nome: string
    candidatos: number
    confirmados: number
    inseridos: number
    /** Presente quando a query do monitor não tem termo positivo utilizável. */
    aviso?: string
  }>
}

export async function materializeClippingsFullScan(input: {
  organizationId: string
  monitorId?: string
  /** Máximo de clippings POR MONITOR (não global). Default 500. */
  maxPerMonitor?: number
  /** Janela em dias sobre coalesce(published_at, created_at). Default 365. */
  sinceDays?: number
}): Promise<MaterializeResult> {
  const maxPerMonitor = Math.min(Math.max(input.maxPerMonitor ?? 500, 25), 2000)
  const sinceDays = input.sinceDays ?? 365

  const monitorRows = await db
    .select()
    .from(clippingMonitors)
    .where(
      input.monitorId
        ? and(
            eq(clippingMonitors.organizationId, input.organizationId),
            eq(clippingMonitors.id, input.monitorId),
          )
        : and(
            eq(clippingMonitors.organizationId, input.organizationId),
            eq(clippingMonitors.status, "active"),
          ),
    )

  const resultado: MaterializeResult = {
    monitors: monitorRows.length,
    candidatos: 0,
    matched: 0,
    inserted: 0,
    janelaDias: sinceDays,
    porMonitor: [],
  }

  // Mesmo haystack de matchesBooleanQuery: título + espaço + conteúdo.
  const haystack = sql`(${articles.title} || ' ' || coalesce(${articles.snippet}, ''))`
  const dataEfetiva = sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`

  for (const monitor of monitorRows) {
    const plan = parseBooleanQuery(monitor.booleanQuery)
    const positivos = [...plan.optional, ...plan.required]

    if (positivos.length === 0) {
      // matchesBooleanQuery devolveria `true` para TUDO nesse caso (sem termo
      // positivo = sem filtro). Aqui isso viraria "todos os 50 mil artigos são
      // clipping deste cliente". Recusa explícita, com aviso — não é silêncio.
      resultado.porMonitor.push({
        nome: monitor.name,
        candidatos: 0,
        confirmados: 0,
        inseridos: 0,
        aviso:
          "query sem termo positivo utilizável — casaria com todos os artigos; monitor ignorado",
      })
      continue
    }

    const condicoes: SQL[] = [
      // OR dos positivos — igual ao `positives.some(...)` do JS.
      or(...positivos.map((t) => sql`${haystack} ilike ${"%" + escapeLike(t) + "%"}`))!,
    ]
    // NOT de cada excluído — igual ao `excluded.some(...)` que retorna false.
    for (const ex of plan.excluded) {
      condicoes.push(sql`${haystack} not ilike ${"%" + escapeLike(ex) + "%"}`)
    }
    if (sinceDays > 0) {
      condicoes.push(gte(dataEfetiva, new Date(Date.now() - sinceDays * 86_400_000)))
    }

    const candidatos = await db
      .select({
        id: articles.id,
        title: articles.title,
        url: articles.url,
        snippet: articles.snippet,
        domain: articles.domain,
        publishedAt: articles.publishedAt,
        createdAt: articles.createdAt,
      })
      .from(articles)
      .where(and(...condicoes))
      .orderBy(desc(dataEfetiva))
      .limit(maxPerMonitor)

    resultado.candidatos += candidatos.length

    // Verificação final com a função ORIGINAL — garante que o SQL não ficou
    // mais permissivo que o comportamento anterior.
    const confirmados = candidatos.filter((a) =>
      matchesBooleanQuery(monitor.booleanQuery, a.title, a.snippet),
    )
    resultado.matched += confirmados.length

    let inseridosMonitor = 0
    if (confirmados.length > 0) {
      // Insert em LOTE. A versão anterior fazia 1 insert por artigo dentro de
      // loop aninhado (monitores × artigos) — com pool de 4 conexões, isso
      // estourava o limite de 60s do Vercel Hobby antes de terminar.
      const linhas = confirmados.map((article) => {
        const publishedAt = article.publishedAt ?? article.createdAt
        const analysis = analyzeClippingArticle({
          title: article.title,
          content: article.snippet,
          mediaOutlet: article.domain,
          mediumType: "web",
          publishedAt,
        })
        return {
          organizationId: input.organizationId,
          monitorId: monitor.id,
          articleId: article.id,
          title: article.title,
          content: article.snippet,
          url: article.url,
          mediaOutlet: article.domain,
          mediumType: "web",
          sentiment: analysis.sentiment,
          sentimentScore: analysis.sentimentScore,
          aveValueBrl: analysis.estimatedAveBrl,
          editorialQuality: analysis.editorialQuality,
          qualityReasons: analysis.qualityReasons,
          publishedAt,
        }
      })
      const gravados = await db
        .insert(clippingItems)
        .values(linhas)
        .onConflictDoNothing() // unique (org, monitor, url) — re-execução não duplica
        .returning({ id: clippingItems.id })
      inseridosMonitor = gravados.length
      resultado.inserted += inseridosMonitor
    }

    resultado.porMonitor.push({
      nome: monitor.name,
      candidatos: candidatos.length,
      confirmados: confirmados.length,
      inseridos: inseridosMonitor,
    })
  }

  return resultado
}
