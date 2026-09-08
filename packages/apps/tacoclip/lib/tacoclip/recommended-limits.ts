/**
 * LIMITES RECOMENDADOS — proposta de engenharia, NÃO os valores do prompt.
 *
 * ── POR QUE ISTO É UM ARQUIVO SEPARADO DE runtime-context.ts ────────────────
 * `PROMPT_DEFAULT_LIMITS` (em runtime-context.ts) modela o que o prompt v3
 * literalmente diz: todos os limites vêm zerados, exceto a reserva de 20%.
 * Esse arquivo continua correto como retrato fiel do texto do prompt.
 *
 * Isto aqui é outra coisa: uma RECOMENDAÇÃO técnica para preencher esses
 * zeros, com o raciocínio explícito por trás de cada número. A Seção 5 do
 * prompt é clara: "O agente pode gerar propostas de alteração, mas não pode
 * aplicá-las automaticamente." Então nenhum destes valores é "oficial" até
 * Márcio confirmar — mesmo estando aqui como `export const`, para o sistema
 * poder rodar com ALGO em vez de nada enquanto a confirmação não vem.
 *
 * ── GRAU DE CONFIANÇA POR VALOR (nem todos têm a mesma base) ─────────────────
 * `max_execution_seconds` e `max_cost_brl` são GROUNDED — derivam de um fato
 * verificável, não de estimativa. Os outros dois são ESTIMADOS — dependem de
 * uma premissa (frequência de execução) que ninguém confirmou ainda.
 */
import type { RunLimits } from "./runtime-context"

export const RECOMMENDED_LIMITS: RunLimits = {
  /**
   * GROUNDED. O próprio repositório já assume o teto documentado do plano
   * Hobby da Vercel: `maxDuration = 60` aparece hardcoded em
   * app/api/admin/taco-os/route.ts, app/api/admin/telegram-test/route.ts e
   * app/api/health/route.ts (todos vistos hoje, 30/07/2026). 60s é um LIMITE
   * DA PLATAFORMA, não uma escolha — passar disso a função é abortada pela
   * Vercel, não por este código. 55 deixa 5s de margem para a resposta HTTP
   * fechar antes do corte duro.
   */
  max_execution_seconds: 55,

  /**
   * GROUNDED, com condição. Hoje NENHUM provedor com custo por chamada está
   * em uso — todo o cascade.ts é RSS/Google News (grátis), Querido Diário
   * (grátis, sem chave) e RapidAPI free tier (grátis até o teto do
   * PROVIDER_BUDGET). Groq tem free tier para o volume atual. Custo real
   * hoje é R$ 0,00 — então o teto correto É zero, não um placeholder vazio.
   * MUDA no dia em que qualquer provedor pago entrar — aí este valor precisa
   * de decisão explícita de Márcio, não um ajuste silencioso.
   */
  max_cost_brl: 0,

  /**
   * ESTIMADO. Base de cálculo: soma dos tetos diários em provider-budget.ts
   * (rss/google_news_query/google_news_site praticamente ilimitados; gdelt
   * 60; youtube 90; rapidapi somados ~150; bluesky 50; querido_diario 200).
   * O teto por RODADA (não por dia) depende de quantas rodadas rodam por
   * dia — número que NINGUÉM confirmou ainda (não há cron ativo confirmado
   * hoje). Assumindo 4 rodadas/dia como palpite de partida, 300 por rodada
   * é conservador. Ajustar assim que a cadência real for decidida.
   */
  max_api_requests_per_run: 300,
  max_api_requests_per_client: 30,

  /**
   * ESTIMADO. Groq free tier tem limite de requisições/minuto documentado
   * publicamente, mas o valor exato do plano ativo desta conta não foi
   * verificado nesta sessão (não tenho acesso à conta Groq). 200 é um piso
   * conservador para não estourar limite de token/minuto num único ciclo.
   */
  max_semantic_reviews: 200,
  max_semantic_reviews_per_client: 20,

  /** ESTIMADO — proporcional aos dois acima, mesma lacuna de confirmação. */
  max_results_per_client: 50,
  max_results_per_region: 150,
  max_articles_to_extract: 300,
  max_human_review_items: 100,

  /**
   * ESTIMADO. Llama 3.1 (o modelo em uso via Groq, confirmado em
   * lib/ai/groq.ts) tem janela de contexto documentada pela própria Groq,
   * mas o plano/tier exato desta conta não foi verificado nesta sessão — não
   * tenho acesso à conta. Valores conservadores para não estourar limite de
   * tokens/minuto do free tier num ciclo só.
   */
  max_input_tokens: 8000,
  max_output_tokens: 2000,

  /** Já é literal do prompt (Seção 6) — não é estimativa. */
  reserve_for_critical_clients_percent: 20,
}

/** Quais dos limites acima são fato verificável vs. estimativa a confirmar. */
export const LIMITES_GROUNDED: (keyof RunLimits)[] = ["max_execution_seconds", "max_cost_brl"]
export const LIMITES_ESTIMADOS: (keyof RunLimits)[] = [
  "max_api_requests_per_run",
  "max_api_requests_per_client",
  "max_semantic_reviews",
  "max_semantic_reviews_per_client",
  "max_results_per_client",
  "max_results_per_region",
  "max_articles_to_extract",
  "max_human_review_items",
  "max_input_tokens",
  "max_output_tokens",
]
