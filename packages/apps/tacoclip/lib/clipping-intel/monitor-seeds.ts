/**
 * Monitores para os 7 clientes do site oficial sem NENHUMA cobertura hoje.
 *
 * ── ORIGEM DO ACHADO ─────────────────────────────────────────────────────────
 * Auditoria de 29/07/2026: dos 10 clientes anunciados em tacoassessoria.com.br
 * /clientes, só Macromaq, Bugio Casa de Cultura e Fanfarra têm monitor. Estes
 * 7 não têm nenhum: Festival de Cinema de Jaraguá do Sul, Espetáculo Green,
 * El Sonidero Insurgente Tour, UNISOCIESC, UNICESUSC, Shopping Itaguaçu,
 * Karsten.
 *
 * ── POR QUE `clipping_monitors` E NÃO `taco_entities` ───────────────────────
 * O repositório tem DOIS sistemas de match desconectados (achado do
 * levantamento de 30/07): `taco_entities` + `taco_article_matches` alimentam
 * o funil de IA (lib/clipping-intel/funnel.ts); `clipping_monitors` +
 * `clipping_items` alimentam o clipping visível em /comunicacao via
 * `materializeMonitorClippings` (app/actions/communication.ts) — que JÁ
 * EXISTE E FUNCIONA. A causa mais provável de "0 clippings apesar de 39.828
 * menções" é `clipping_monitors` vazia, não a ausência do job. Por isso este
 * arquivo cria MONITORES, não entidades — ataca a causa, não sintoma.
 *
 * ── SINTAXE DA QUERY (verificada em lib/communication/boolean-query.ts) ─────
 * Termos SEM aspas são tokenizados palavra a palavra e casam SOLTOS — por
 * isso toda frase aqui vem entre aspas. Testado localmente: a query de
 * "Espetáculo Green" com aspas NÃO casa com "energia green" solto num
 * título; sem aspas, casaria (falso positivo). `OR` é aceito mas redundante
 * (o matcher já trata todo termo positivo como OR) — mantido só por
 * legibilidade para quem for revisar a query depois.
 *
 * ── DE ONDE VÊM OS ALIASES ───────────────────────────────────────────────────
 * Nome oficial: extraído do site tacoassessoria.com.br/clientes (verificado
 * em 29/07/2026, registrado no contexto da thread). Alias sem acento: de
 * lib/clipping-intel/carteira-seed.ts (`aliasCandidates`), já presente no
 * repositório — não inventado agora.
 *
 * ── LACUNA DECLARADA ─────────────────────────────────────────────────────────
 * "Karsten" sozinho é um termo mais largo que os outros seis (nome de marca
 * comum). Não encontrei homônimo documentado para excluir via NOT — se
 * aparecer falso positivo, é feedback do tipo "termo negativo necessário"
 * (Seção 34 do prompt v3), não um erro deste seed.
 */
import { eq, and, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { clippingMonitors } from "@/lib/db/schema"

export type MonitorSeed = {
  name: string
  booleanQuery: string
  /** Fonte do nome/alias — auditável, não decorativo. */
  origem: string
}

export const MONITOR_SEEDS_CLIENTES_SEM_COBERTURA: MonitorSeed[] = [
  {
    name: "Festival de Cinema de Jaraguá do Sul",
    booleanQuery: `"Festival de Cinema de Jaraguá do Sul" OR "Festival de Cinema de Jaragua do Sul"`,
    origem: "nome oficial do site + alias de carteira-seed.ts",
  },
  {
    name: "Espetáculo Green",
    booleanQuery: `"Espetáculo Green" OR "Espetaculo Green"`,
    origem: "nome oficial do site + alias de carteira-seed.ts",
  },
  {
    name: "El Sonidero Insurgente Tour",
    booleanQuery: `"El Sonidero Insurgente Tour" OR "El Sonidero Insurgente"`,
    origem: "nome oficial do site (com 'Tour') + forma curta de carteira-seed.ts",
  },
  {
    name: "UNISOCIESC",
    booleanQuery: `"UNISOCIESC"`,
    origem: "nome oficial do site — sigla própria, sem alias conhecido",
  },
  {
    name: "UNICESUSC",
    booleanQuery: `"UNICESUSC"`,
    origem: "nome oficial do site — sigla própria, sem alias conhecido",
  },
  {
    name: "Shopping Itaguaçu",
    booleanQuery: `"Shopping Itaguaçu" OR "Shopping Itaguacu"`,
    origem: "nome oficial do site + alias de carteira-seed.ts",
  },
  {
    name: "Karsten",
    booleanQuery: `"Karsten" OR "Karsten Home Store"`,
    origem: "nome oficial do site + marca relacionada de carteira-seed.ts",
  },
]

export type EnsureResult = {
  name: string
  action: "created" | "already_exists"
  id: string
}

/**
 * Cria o monitor se não existir (por nome, case-insensitive, dentro da org).
 * Idempotente: rodar de novo não duplica. Não sobrescreve booleanQuery de um
 * monitor já existente — se alguém editou manualmente, essa edição vale.
 */
export async function ensureClientMonitors(
  organizationId: string,
  userId: string,
): Promise<EnsureResult[]> {
  const out: EnsureResult[] = []

  for (const seed of MONITOR_SEEDS_CLIENTES_SEM_COBERTURA) {
    const [existing] = await db
      .select({ id: clippingMonitors.id })
      .from(clippingMonitors)
      .where(
        and(
          eq(clippingMonitors.organizationId, organizationId),
          sql`lower(${clippingMonitors.name}) = lower(${seed.name})`,
        ),
      )
      .limit(1)

    if (existing) {
      out.push({ name: seed.name, action: "already_exists", id: existing.id })
      continue
    }

    const [row] = await db
      .insert(clippingMonitors)
      .values({
        organizationId,
        name: seed.name,
        booleanQuery: seed.booleanQuery,
        notifyEmail: true,
        notifyWhatsapp: false,
        status: "active",
        createdBy: userId,
      })
      .returning({ id: clippingMonitors.id })

    out.push({ name: seed.name, action: "created", id: row.id })
  }

  return out
}
