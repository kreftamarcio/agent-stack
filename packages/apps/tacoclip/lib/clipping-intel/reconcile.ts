/**
 * Motor de conciliação da carteira (Módulo Mestre v2 §6, Fase 3).
 *
 * Regras invioláveis:
 *  - ADITIVO: nunca apaga, nunca mescla, nunca sobrescreve confirmado.
 *  - Match no banco → vincula (link) com evidência type=database.
 *  - Sem match → cria entidade com o status proposto no seed.
 *  - Ambíguo → status needs_validation + relação pending para revisão humana.
 *  - Alias sem evidência nasce pending. Hipótese ≠ fato.
 *  - Idempotente: reexecutar não duplica (chave org+type+normalized_name).
 */
import { and, eq, isNull } from "drizzle-orm"
import { db } from "@/lib/db"
import { agencyClients, organizations } from "@/lib/db/schema"
import {
  evidenceReferences,
  tacoEntities,
  tacoEntityAliases,
  tacoEntityRelations,
} from "@/lib/db/schema-intel"
import {
  ACTIVE_PORTFOLIO,
  GENERIC_NAMES,
  HISTORICAL_PORTFOLIO,
  type SeedRecord,
} from "./carteira-seed"
import { nameKeys, tokenSimilarity } from "./normalize"

export type ReconcileDecision = {
  seedName: string
  seedType: string
  proposedStatus: string
  action:
    | "already_exists"
    | "link_existing_client"
    | "create"
    | "create_needs_validation"
  matchEvidence: string | null
  matchedClientId: string | null
  matchedClientName: string | null
  archivedMatch: boolean
  similarCandidates: Array<{ name: string; similarity: number }>
  classification: "CONFIRMADO" | "PROVÁVEL" | "INCERTO" | "NÃO_ENCONTRADO"
  generic: boolean
  aliasesPlanned: number
  relationsPlanned: number
}

export type ReconcileReport = {
  ok: boolean
  mode: "dry_run" | "applied"
  organizationId: string
  organizationName: string
  totals: {
    seeds: number
    alreadyExists: number
    linkedToExistingClients: number
    created: number
    createdNeedsValidation: number
    aliasesCreated: number
    relationsCreated: number
    evidencesCreated: number
    duplicatesAvoided: number
  }
  decisions: ReconcileDecision[]
  pendingValidation: string[]
  warnings: string[]
  ts: string
}

const GENERIC_SET = new Set(GENERIC_NAMES.map((n) => nameKeys(n).strict))

/**
 * Genérico = APENAS a lista explícita do Módulo Mestre §2.4 OU o que o seed
 * marcou explicitamente. NÃO usar looksGeneric() aqui: marcas distintivas de
 * token único (Havan, Braskem, Sicredi) NÃO são genéricas — forçar contexto
 * nelas reduziria o recall de marcas nacionais (contradiz a meta ZERO-MISS).
 * looksGeneric() fica só como aviso de cobertura em queries.ts.
 */
function isGenericSeed(seed: SeedRecord): boolean {
  return Boolean(seed.generic) || GENERIC_SET.has(nameKeys(seed.name).strict)
}

/** Conjunto normalizado dos nomes realmente genéricos (seed.generic || lista §2.4). */
function buildGenericStrictSet(): Set<string> {
  const set = new Set(GENERIC_SET)
  for (const s of [...ACTIVE_PORTFOLIO, ...HISTORICAL_PORTFOLIO]) {
    if (s.generic) set.add(nameKeys(s.name).strict)
  }
  return set
}

export async function resolveOrganization(orgParam?: string | null) {
  const orgs = await db.select().from(organizations)
  if (orgParam) {
    const hit = orgs.find((o) => o.id === orgParam || o.slug === orgParam)
    if (hit) return { org: hit, orgs }
    return { org: null, orgs }
  }
  if (orgs.length === 1) return { org: orgs[0]!, orgs }
  const taco = orgs.find(
    (o) => o.slug.toLowerCase().includes("taco") || o.name.toLowerCase().includes("taco"),
  )
  return { org: taco ?? null, orgs }
}

export async function reconcileCarteira(input: {
  apply: boolean
  organization?: string | null
  actor?: string
}): Promise<ReconcileReport | { ok: false; error: string; organizations: Array<{ id: string; slug: string; name: string }> }> {
  const { org, orgs } = await resolveOrganization(input.organization)
  if (!org) {
    return {
      ok: false,
      error:
        orgs.length === 0
          ? "Nenhuma organização no banco — crie a organização TACO antes de conciliar."
          : "Múltiplas organizações e nenhuma 'taco' — informe ?org=<id|slug>.",
      organizations: orgs.map((o) => ({ id: o.id, slug: o.slug, name: o.name })),
    }
  }

  const actor = input.actor ?? "fable-5-reconcile"
  const warnings: string[] = []

  // Snapshot do estado atual (inclui arquivados para matching de "registro arquivado")
  const clientsAll = await db
    .select()
    .from(agencyClients)
    .where(eq(agencyClients.organizationId, org.id))
  const clientsActive = clientsAll.filter((c) => !c.deletedAt)
  const existingEntities = await db
    .select()
    .from(tacoEntities)
    .where(and(eq(tacoEntities.organizationId, org.id), isNull(tacoEntities.deletedAt)))

  const entityByKey = new Map<string, (typeof existingEntities)[number]>()
  for (const e of existingEntities) {
    entityByKey.set(`${e.entityType}:${e.normalizedName}`, e)
  }

  type ClientRow = (typeof clientsAll)[number]
  const clientIndex: Array<{ keys: ReturnType<typeof nameKeys>; row: ClientRow }> =
    clientsAll.map((c) => ({ keys: nameKeys(c.name), row: c }))

  function matchClient(seedName: string): { row: ClientRow; how: string } | null {
    const k = nameKeys(seedName)
    for (const c of clientIndex) {
      if (c.keys.raw.toLowerCase() === k.raw.toLowerCase()) return { row: c.row, how: "nome exato (case-insensitive)" }
    }
    for (const c of clientIndex) {
      if (c.keys.search === k.search) return { row: c.row, how: "nome sem acento" }
    }
    for (const c of clientIndex) {
      if (c.keys.strict === k.strict) return { row: c.row, how: "nome normalizado (sem pontuação)" }
    }
    for (const c of clientIndex) {
      if (c.row.slug === k.slug) return { row: c.row, how: "slug" }
    }
    for (const c of clientIndex) {
      const company = c.row.company ? nameKeys(c.row.company).strict : null
      if (company && company === k.strict) return { row: c.row, how: "razão social (company)" }
    }
    return null
  }

  function similarCandidates(seedName: string): Array<{ name: string; similarity: number }> {
    return clientIndex
      .map((c) => ({ name: c.row.name, similarity: tokenSimilarity(seedName, c.row.name) }))
      .filter((x) => x.similarity >= 0.5 && x.similarity < 1)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3)
  }

  const seeds: SeedRecord[] = [...ACTIVE_PORTFOLIO, ...HISTORICAL_PORTFOLIO]
  const decisions: ReconcileDecision[] = []
  const totals = {
    seeds: seeds.length,
    alreadyExists: 0,
    linkedToExistingClients: 0,
    created: 0,
    createdNeedsValidation: 0,
    aliasesCreated: 0,
    relationsCreated: 0,
    evidencesCreated: 0,
    duplicatesAvoided: 0,
  }

  // id da entidade por strict-key do nome do seed — para criar relações depois
  const plannedIdByStrict = new Map<string, string>()

  // ── Passo 1: decisões por seed ────────────────────────────────────────────
  for (const seed of seeds) {
    const k = nameKeys(seed.name)
    const generic = isGenericSeed(seed)
    const existing = entityByKey.get(`${seed.type}:${k.search}`)
    const clientHit = matchClient(seed.name)
    const sims = similarCandidates(seed.name)

    if (existing) {
      totals.alreadyExists++
      totals.duplicatesAvoided++
      plannedIdByStrict.set(k.strict, existing.id)
      decisions.push({
        seedName: seed.name,
        seedType: seed.type,
        proposedStatus: existing.status,
        action: "already_exists",
        matchEvidence: "taco_entities já contém a entidade (idempotência)",
        matchedClientId: existing.agencyClientId ?? null,
        matchedClientName: null,
        archivedMatch: false,
        similarCandidates: sims,
        classification: "CONFIRMADO",
        generic,
        aliasesPlanned: 0,
        relationsPlanned: 0,
      })
      continue
    }

    // Relação pendente não impede monitorar o nome principal do cliente ativo;
    // mas match em registro ARQUIVADO exige decisão humana.
    const finalStatus = clientHit?.row.deletedAt
      ? "needs_validation"
      : seed.proposedStatus

    const action = clientHit
      ? "link_existing_client"
      : finalStatus === "active"
        ? "create"
        : "create_needs_validation"

    if (action === "link_existing_client") totals.linkedToExistingClients++
    else if (action === "create") totals.created++
    else totals.createdNeedsValidation++

    decisions.push({
      seedName: seed.name,
      seedType: seed.type,
      proposedStatus: finalStatus,
      action,
      matchEvidence: clientHit
        ? `agency_clients match por ${clientHit.how}${clientHit.row.deletedAt ? " (ARQUIVADO)" : ""}`
        : null,
      matchedClientId: clientHit?.row.id ?? null,
      matchedClientName: clientHit?.row.name ?? null,
      archivedMatch: Boolean(clientHit?.row.deletedAt),
      similarCandidates: sims,
      classification: clientHit ? "CONFIRMADO" : sims.length > 0 ? "PROVÁVEL" : "NÃO_ENCONTRADO",
      generic,
      aliasesPlanned: seed.aliasCandidates?.length ?? 0,
      relationsPlanned: seed.possiblyRelatedTo?.length ?? 0,
    })
  }

  const pendingValidation = decisions
    .filter((d) => d.proposedStatus === "needs_validation" || d.relationsPlanned > 0 || d.archivedMatch)
    .map((d) => d.seedName)

  if (!input.apply) {
    return {
      ok: true,
      mode: "dry_run",
      organizationId: org.id,
      organizationName: org.name,
      totals,
      decisions,
      pendingValidation,
      warnings,
      ts: new Date().toISOString(),
    }
  }

  // ── Passo 2: aplicar (aditivo, idempotente) ───────────────────────────────
  for (let i = 0; i < seeds.length; i++) {
    const seed = seeds[i]!
    const d = decisions[i]!
    if (d.action === "already_exists") continue
    const k = nameKeys(seed.name)

    // Evidência da origem (carteira informada e/ou match no banco)
    const [ev] = await db
      .insert(evidenceReferences)
      .values({
        organizationId: org.id,
        type: d.matchedClientId ? "database" : "manual",
        sourceId: d.matchedClientId ?? "carteira-taco-2026-07",
        extractedValue: d.matchedClientId
          ? `Match ${d.matchEvidence} → ${d.matchedClientName}`
          : `Carteira informada pela equipe TACO (2026-07): ${seed.name}`,
        confidence: d.matchedClientId ? 0.95 : 0.7,
        verifiedBy: actor,
      })
      .returning({ id: evidenceReferences.id })
    totals.evidencesCreated++

    const [entity] = await db
      .insert(tacoEntities)
      .values({
        organizationId: org.id,
        entityType: seed.type,
        officialName: seed.name,
        displayName: seed.name,
        normalizedName: k.search,
        searchName: k.search,
        status: d.proposedStatus,
        monitoringPriority: d.proposedStatus === "active" ? 7 : 3,
        confidence: d.matchedClientId ? 0.9 : 0.6,
        agencyClientId: d.archivedMatch ? null : d.matchedClientId,
        isGenericName: d.generic,
        requiresContext: d.generic,
        targetCities: seed.cities ?? [],
        ambiguousTerms: seed.possiblyRelatedTo ?? [],
        notes: seed.notes ?? null,
      })
      .onConflictDoNothing()
      .returning({ id: tacoEntities.id })

    if (!entity) {
      totals.duplicatesAvoided++
      continue
    }
    plannedIdByStrict.set(k.strict, entity.id)

    for (const alias of seed.aliasCandidates ?? []) {
      const ak = nameKeys(alias)
      await db
        .insert(tacoEntityAliases)
        .values({
          entityId: entity.id,
          alias,
          normalizedAlias: ak.search,
          aliasType: "search_variant",
          status: "pending", // sem evidência ≠ confirmado
          evidenceId: ev?.id ?? null,
        })
        .onConflictDoNothing()
      totals.aliasesCreated++
    }
  }

  // ── Passo 3: relações pendentes (validação humana) ────────────────────────
  for (const seed of seeds) {
    const from = plannedIdByStrict.get(nameKeys(seed.name).strict)
    if (!from) continue
    for (const relName of seed.possiblyRelatedTo ?? []) {
      const to = plannedIdByStrict.get(nameKeys(relName).strict)
      if (!to || to === from) continue
      await db
        .insert(tacoEntityRelations)
        .values({
          parentEntityId: from,
          childEntityId: to,
          relationType: "related",
          status: "pending",
          notes: "Sugerido pela carteira informada — validar antes de confirmar (não unificar).",
        })
        .onConflictDoNothing()
      totals.relationsCreated++
    }
  }

  return {
    ok: true,
    mode: "applied",
    organizationId: org.id,
    organizationName: org.name,
    totals,
    decisions,
    pendingValidation,
    warnings,
    ts: new Date().toISOString(),
  }
}

// ── Correção de flags genéricas (Red Team: proteger recall de marcas) ───────
// Recalcula is_generic_name/requires_context das entidades já persistidas pela
// regra correta (só lista §2.4 + seed.generic). UPDATE de 2 colunas booleanas.
export async function refreshGenericFlags(input: {
  organization?: string | null
}): Promise<{ ok: boolean; error?: string; updated: number; nowGeneric: string[] }> {
  const { org } = await resolveOrganization(input.organization)
  if (!org) return { ok: false, error: "Organização não resolvida.", updated: 0, nowGeneric: [] }

  const genericSet = buildGenericStrictSet()
  const entities = await db
    .select()
    .from(tacoEntities)
    .where(and(eq(tacoEntities.organizationId, org.id), isNull(tacoEntities.deletedAt)))

  let updated = 0
  const nowGeneric: string[] = []
  for (const e of entities) {
    const shouldBeGeneric = genericSet.has(nameKeys(e.officialName).strict)
    if (shouldBeGeneric) nowGeneric.push(e.displayName)
    if (e.isGenericName !== shouldBeGeneric || e.requiresContext !== shouldBeGeneric) {
      await db
        .update(tacoEntities)
        .set({
          isGenericName: shouldBeGeneric,
          requiresContext: shouldBeGeneric,
          updatedAt: new Date(),
        })
        .where(eq(tacoEntities.id, e.id))
      updated++
    }
  }
  return { ok: true, updated, nowGeneric: nowGeneric.sort() }
}

// ── Relatório de validação (lê o estado REAL persistido) ────────────────────
export type ValidationReport = {
  ok: true
  organizationId: string
  organizationName: string
  counts: {
    entities: number
    linkedToClients: number
    needsValidation: number
    aliasesPending: number
    relationsPending: number
    evidences: number
    genericFlagged: number
  }
  linked: Array<{ name: string; type: string; agencyClientId: string; confidence: number }>
  needsValidation: Array<{ name: string; type: string; generic: boolean; ambiguousWith: string[] }>
  ambiguousPairs: Array<{ from: string; to: string; relationType: string; status: string }>
  ts: string
}

export async function buildValidationReport(input: {
  organization?: string | null
}): Promise<ValidationReport | { ok: false; error: string }> {
  const { org } = await resolveOrganization(input.organization)
  if (!org) return { ok: false, error: "Organização não resolvida — informe ?org=<id|slug>." }

  const entities = await db
    .select()
    .from(tacoEntities)
    .where(and(eq(tacoEntities.organizationId, org.id), isNull(tacoEntities.deletedAt)))

  const byId = new Map(entities.map((e) => [e.id, e]))

  const aliases = await db.select().from(tacoEntityAliases)
  const relations = await db.select().from(tacoEntityRelations)
  const evidences = await db
    .select({ id: evidenceReferences.id })
    .from(evidenceReferences)
    .where(eq(evidenceReferences.organizationId, org.id))

  const entityIds = new Set(entities.map((e) => e.id))
  const pendingAliases = aliases.filter(
    (a) => a.status === "pending" && entityIds.has(a.entityId),
  )
  const pendingRelations = relations.filter(
    (r) => r.status === "pending" && entityIds.has(r.parentEntityId) && entityIds.has(r.childEntityId),
  )

  const linked = entities
    .filter((e) => e.agencyClientId)
    .map((e) => ({
      name: e.displayName,
      type: e.entityType,
      agencyClientId: e.agencyClientId!,
      confidence: e.confidence,
    }))

  const needsValidation = entities
    .filter((e) => e.status === "needs_validation")
    .map((e) => ({
      name: e.displayName,
      type: e.entityType,
      generic: e.isGenericName,
      ambiguousWith: (e.ambiguousTerms as string[]) ?? [],
    }))

  const ambiguousPairs = pendingRelations.map((r) => ({
    from: byId.get(r.parentEntityId)?.displayName ?? r.parentEntityId,
    to: byId.get(r.childEntityId)?.displayName ?? r.childEntityId,
    relationType: r.relationType,
    status: r.status,
  }))

  return {
    ok: true,
    organizationId: org.id,
    organizationName: org.name,
    counts: {
      entities: entities.length,
      linkedToClients: linked.length,
      needsValidation: needsValidation.length,
      aliasesPending: pendingAliases.length,
      relationsPending: pendingRelations.length,
      evidences: evidences.length,
      genericFlagged: entities.filter((e) => e.isGenericName).length,
    },
    linked: linked.sort((a, b) => a.name.localeCompare(b.name)),
    needsValidation: needsValidation.sort((a, b) => a.name.localeCompare(b.name)),
    ambiguousPairs: ambiguousPairs.sort((a, b) => a.from.localeCompare(b.from)),
    ts: new Date().toISOString(),
  }
}
