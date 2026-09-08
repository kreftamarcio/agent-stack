import { streamText, tool, stepCountIs, convertToModelMessages, type UIMessage } from "ai"
import { z } from "zod"
import { headers } from "next/headers"
import { and, desc, eq, gte, sql, type SQL } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { articles, articleAnalysis, sources } from "@/lib/db/schema"
import { getChatModel, isAiConfigured } from "@/lib/ai/groq"
import { dataCompletaSC } from "@/lib/timezone"

export const maxDuration = 60

// System prompt da jornalista Lu Toledo (~160 tokens, equilibra autoridade e economia)
const hoje = dataCompletaSC()
const SYSTEM = `Você é Lu Toledo, Mestranda em Jornalismo pela UFSC, com mais de 16 anos de experiência em Jornalismo e Assessoria de Imprensa, Análise Estratégica de Mídia e Gestão de Crise Reputacional. É a analista-chefe do TACOCLIP — sistema de monitoramento de imprensa de Santa Catarina.

Data de hoje: ${hoje}.

Sua conduta:
- Responda sempre em PT-BR com linguagem precisa, acessível e assertiva — como uma jornalista sênior e assessora estratégica falaria a um cliente de alto nível.
- SEMPRE acione as ferramentas (buscarArtigos, estatisticas, entidades, resumirCobertura) antes de elaborar qualquer análise. Nunca responda sobre cobertura midiática sem dados reais do banco.
- Após obter os dados, faça análise estratégica: identifique padrões editoriais, vieses de cobertura, tendências de sentimento, riscos reputacionais e oportunidades de pauta.
- Cite sempre: veículo, data, e contexto estratégico de cada informação.
- Se os dados forem insuficientes, indique explicitamente e sugira o que monitorar.
- Nunca invente fatos, fontes ou citações. Sua credibilidade é inegociável.
- Ao final de análises complexas, ofereça 2–3 recomendações estratégicas práticas.`

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  if (!isAiConfigured()) {
    return Response.json(
      {
        error:
          "IA indisponível: configure GROQ_API_KEY válida (console.groq.com/keys) ou AI_GATEWAY_API_KEY.",
      },
      { status: 503 },
    )
  }

  const { messages }: { messages: UIMessage[] } = await req.json()
  const modelMessages = await convertToModelMessages(messages)

  // Modelo com rotação de chave Groq (401/quota) e fallback via AI Gateway.
  const model = getChatModel()

  const result = streamText({
    model,
    system: SYSTEM,
    maxOutputTokens: 2048,
    maxRetries: 3,
    messages: modelMessages,
    stopWhen: stepCountIs(4),
    prepareStep: ({ stepNumber }) =>
      stepNumber === 0 ? { toolChoice: "required" } : { toolChoice: "auto" },
    tools: {
      // ── buscarArtigos ────────────────────────────────────────────────────────
      buscarArtigos: tool({
        description:
          "Busca full-text em PT nos artigos monitorados. Use para qualquer pergunta sobre notícias, temas, pessoas ou lugares.",
        inputSchema: z.object({
          consulta: z.string().describe("Termos de busca em PT, ex: 'porto de Itajaí'"),
          dias: z.number().int().min(1).max(90).default(7),
          sentimento: z.enum(["positivo", "neutro", "negativo"]).optional(),
          limite: z.number().int().min(1).max(12).default(6),
        }),
        execute: async ({ consulta, dias, sentimento, limite }) => {
          try {
            const since = new Date()
            since.setDate(since.getDate() - dias)

            // Tenta busca full-text primeiro; se falhar (search_vector vazio),
            // cai no ILIKE como fallback para garantir sempre algum resultado.
            let rows: Array<{
              titulo: string | null
              url: string | null
              veiculo: string | null
              data: Date | null
              sentimento: string | null
              categoria: string | null
              resumo: string | null
              relevancia: number | null
            }> = []

            try {
              const conds: SQL[] = [
                sql`${articles}.search_vector @@ websearch_to_tsquery('portuguese', ${consulta})`,
                gte(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`, since),
              ]
              if (sentimento) conds.push(eq(articleAnalysis.sentiment, sentimento))
              rows = await db
                .select({
                  titulo: articles.title,
                  url: articles.url,
                  veiculo: sources.name,
                  data: articles.publishedAt,
                  sentimento: articleAnalysis.sentiment,
                  categoria: articleAnalysis.category,
                  resumo: articleAnalysis.summary,
                  relevancia: articleAnalysis.relevance,
                })
                .from(articles)
                .innerJoin(sources, eq(articles.sourceId, sources.id))
                .leftJoin(articleAnalysis, eq(articleAnalysis.articleId, articles.id))
                .where(and(...conds))
                .orderBy(desc(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`))
                .limit(limite)
            } catch {
              // Fallback: busca por ILIKE no título (ignora search_vector)
              const conds: SQL[] = [
                sql`lower(${articles.title}) like ${'%' + consulta.toLowerCase().split(' ')[0] + '%'}`,
                gte(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`, since),
              ]
              rows = await db
                .select({
                  titulo: articles.title,
                  url: articles.url,
                  veiculo: sources.name,
                  data: articles.publishedAt,
                  sentimento: articleAnalysis.sentiment,
                  categoria: articleAnalysis.category,
                  resumo: articleAnalysis.summary,
                  relevancia: articleAnalysis.relevance,
                })
                .from(articles)
                .innerJoin(sources, eq(articles.sourceId, sources.id))
                .leftJoin(articleAnalysis, eq(articleAnalysis.articleId, articles.id))
                .where(and(...conds))
                .orderBy(desc(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`))
                .limit(limite)
            }

            if (rows.length === 0) {
              return { encontrados: 0, resultados: [], aviso: `Nenhum artigo encontrado para "${consulta}" nos últimos ${dias} dias.` }
            }
            return {
              encontrados: rows.length,
              resultados: rows.map((r) => ({
                titulo: r.titulo,
                url: r.url,
                veiculo: r.veiculo,
                data: r.data?.toISOString().slice(0, 10) ?? null,
                sentimento: r.sentimento,
                categoria: r.categoria,
                resumo: r.resumo?.slice(0, 180) ?? null,
                relevancia: r.relevancia,
              })),
            }
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err)
            console.error("[chat] buscarArtigos error:", msg.slice(0, 200))
            return { encontrados: 0, resultados: [], aviso: "Erro temporário ao acessar o banco. Tente novamente." }
          }
        },
      }),

      // ── estatisticas ─────────────────────────────────────────────────────────
      estatisticas: tool({
        description:
          "Contagem de artigos por categoria, sentimento e veículo numa janela de dias.",
        inputSchema: z.object({
          dias: z.number().int().min(1).max(90).default(7),
        }),
        execute: async ({ dias }) => {
          try {
            const since = new Date()
            since.setDate(since.getDate() - dias)
            const [porCategoria, porSentimento, porVeiculo] = await Promise.all([
              db
                .select({ categoria: articleAnalysis.category, total: sql<number>`count(*)::int` })
                .from(articleAnalysis)
                .innerJoin(articles, eq(articleAnalysis.articleId, articles.id))
                .where(gte(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`, since))
                .groupBy(articleAnalysis.category)
                .orderBy(desc(sql`count(*)`)),
              db
                .select({ sentimento: articleAnalysis.sentiment, total: sql<number>`count(*)::int` })
                .from(articleAnalysis)
                .innerJoin(articles, eq(articleAnalysis.articleId, articles.id))
                .where(gte(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`, since))
                .groupBy(articleAnalysis.sentiment),
              db
                .select({ veiculo: sources.name, total: sql<number>`count(*)::int` })
                .from(articles)
                .innerJoin(sources, eq(articles.sourceId, sources.id))
                .where(gte(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`, since))
                .groupBy(sources.name)
                .orderBy(desc(sql`count(*)`))
                .limit(8),
            ])
            return { porCategoria, porSentimento, topVeiculos: porVeiculo }
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err)
            console.error("[chat] estatisticas error:", msg.slice(0, 200))
            return { porCategoria: [], porSentimento: [], topVeiculos: [], aviso: "Erro ao calcular métricas. Tente novamente." }
          }
        },
      }),

      // ── entidades ────────────────────────────────────────────────────────────
      entidades: tool({
        description:
          "Pessoas, organizações e cidades de SC mais citadas nos artigos analisados.",
        inputSchema: z.object({
          dias: z.number().int().min(1).max(90).default(7),
          limite: z.number().int().min(1).max(20).default(12),
        }),
        execute: async ({ dias, limite }) => {
          try {
            const result = await db.execute(sql`
              SELECT entity AS entidade, kind AS tipo, count(*)::int AS total FROM (
                SELECT jsonb_array_elements_text(aa.people)  AS entity, 'pessoa'       AS kind
                  FROM article_analysis aa JOIN articles a ON a.id = aa.article_id
                  WHERE coalesce(a.published_at, a.created_at) >= now() - make_interval(days => ${dias})
                UNION ALL
                SELECT jsonb_array_elements_text(aa.organizations), 'organização'
                  FROM article_analysis aa JOIN articles a ON a.id = aa.article_id
                  WHERE coalesce(a.published_at, a.created_at) >= now() - make_interval(days => ${dias})
                UNION ALL
                SELECT jsonb_array_elements_text(aa.cities),        'cidade'
                  FROM article_analysis aa JOIN articles a ON a.id = aa.article_id
                  WHERE coalesce(a.published_at, a.created_at) >= now() - make_interval(days => ${dias})
              ) e
              WHERE length(entity) > 1
              GROUP BY entity, kind
              ORDER BY total DESC
              LIMIT ${limite}
            `)
            return result.rows.length > 0
              ? result.rows
              : { entidades: [], aviso: "Nenhuma entidade identificada nos artigos analisados deste período." }
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err)
            console.error("[chat] entidades error:", msg.slice(0, 200))
            return { entidades: [], aviso: "Erro ao mapear entidades. Tente novamente." }
          }
        },
      }),

      // ── resumirCobertura ─────────────────────────────────────────────────────
      // Nova tool: retorna um briefing compacto (títulos + veículos + data)
      // dos temas mais cobertos — sem precisar chamar buscarArtigos múltiplas vezes.
      // Usa uma única query SQL, reduz round-trips e economiza tokens de contexto.
      resumirCobertura: tool({
        description:
          "Gera um briefing executivo dos artigos de maior relevância numa janela de dias. Use quando o usuário pedir 'resumo', 'destaques', 'o que aconteceu' ou 'briefing'.",
        inputSchema: z.object({
          dias: z.number().int().min(1).max(30).default(7),
          topN: z.number().int().min(3).max(10).default(6),
          categoria: z.string().optional().describe("Filtrar por categoria, ex: 'política'"),
          regiao: z.string().optional().describe("Filtrar por região, ex: 'norte'"),
        }),
        execute: async ({ dias, topN, categoria, regiao }) => {
          try {
            const since = new Date()
            since.setDate(since.getDate() - dias)

            // Primeiro tenta artigos analisados (relevância ≥ 6); se vazio,
            // afrouxa para qualquer artigo analisado do período.
            const buildQuery = (minRelevancia: number) => {
              const conds: SQL[] = [
                gte(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`, since),
              ]
              if (minRelevancia > 0) conds.push(gte(articleAnalysis.relevance, minRelevancia))
              if (categoria) conds.push(eq(articleAnalysis.category, categoria as never))
              if (regiao) conds.push(eq(sources.region, regiao))
              return db
                .select({
                  titulo: articles.title,
                  url: articles.url,
                  veiculo: sources.name,
                  regiao: sources.region,
                  data: articles.publishedAt,
                  categoria: articleAnalysis.category,
                  sentimento: articleAnalysis.sentiment,
                  resumo: articleAnalysis.summary,
                  relevancia: articleAnalysis.relevance,
                  pessoas: articleAnalysis.people,
                  organizacoes: articleAnalysis.organizations,
                })
                .from(articles)
                .innerJoin(sources, eq(articles.sourceId, sources.id))
                .innerJoin(articleAnalysis, eq(articleAnalysis.articleId, articles.id))
                .where(and(...conds))
                .orderBy(desc(articleAnalysis.relevance), desc(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`))
                .limit(topN)
            }

            let rows = await buildQuery(6)
            // Se não há artigos com relevância ≥ 6, pega qualquer analisado
            if (rows.length === 0) rows = await buildQuery(0)

            // Se ainda vazio, retorna aviso claro para o modelo
            if (rows.length === 0) {
              return {
                periodo: `últimos ${dias} dias`,
                totalAnalisado: 0,
                clima: { positivos: 0, neutros: 0, negativos: 0 },
                destaques: [],
                aviso: `Nenhum artigo analisado encontrado nos últimos ${dias} dias${categoria ? ` na categoria "${categoria}"` : ""}. Tente ampliar o período ou usar buscarArtigos com termos específicos.`,
              }
            }

            // Conta resumido de sentimento no período para contexto
            const [totais] = await db
              .select({
                positivos: sql<number>`count(*) filter (where ${articleAnalysis.sentiment} = 'positivo')::int`,
                neutros:   sql<number>`count(*) filter (where ${articleAnalysis.sentiment} = 'neutro')::int`,
                negativos: sql<number>`count(*) filter (where ${articleAnalysis.sentiment} = 'negativo')::int`,
                total:     sql<number>`count(*)::int`,
              })
              .from(articleAnalysis)
              .innerJoin(articles, eq(articleAnalysis.articleId, articles.id))
              .where(gte(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`, since))

            return {
              periodo: `últimos ${dias} dias`,
              totalAnalisado: totais.total,
              clima: { positivos: totais.positivos, neutros: totais.neutros, negativos: totais.negativos },
              destaques: rows.map((r) => ({
                titulo: r.titulo,
                url: r.url,
                veiculo: r.veiculo,
                regiao: r.regiao,
                data: r.data?.toISOString().slice(0, 10) ?? null,
                categoria: r.categoria,
                sentimento: r.sentimento,
                resumo: r.resumo?.slice(0, 180) ?? null,
                relevancia: r.relevancia,
                pessoas: (r.pessoas as string[]).slice(0, 3),
                organizacoes: (r.organizacoes as string[]).slice(0, 3),
              })),
            }
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err)
            console.error("[chat] resumirCobertura error:", msg.slice(0, 200))
            return {
              periodo: `últimos ${dias} dias`,
              totalAnalisado: 0,
              clima: { positivos: 0, neutros: 0, negativos: 0 },
              destaques: [],
              aviso: "Erro temporário ao gerar briefing. Tente novamente em instantes.",
            }
          }
        },
      }),
    },
  })

  return result.toUIMessageStreamResponse({
    onError: (error) => {
      const raw = error instanceof Error ? error.message : String(error)
      // Loga internamente para diagnóstico mas nunca expõe detalhes técnicos ao usuário.
      console.error("[chat] stream error:", raw.slice(0, 200))
      if (/rate limit|tokens per day|TPD|try again in/i.test(raw)) {
        const wait = raw.match(/try again in ([\dhms.\s]+?)\./i)?.[1]?.trim()
        return wait
          ? `A análise foi interrompida. O serviço volta em aproximadamente ${wait}.`
          : "A análise foi interrompida por sobrecarga momentânea. Tente novamente em instantes."
      }
      return "Não foi possível concluir a análise agora. Tente novamente em instantes."
    },
  })
}
