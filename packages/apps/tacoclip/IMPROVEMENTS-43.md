# TACOCLIP +43% — Agentes de Inteligência

Implementado em 2026-07-16 sobre o baseline do Épico A+ (leads + RapidAPI + Upstash).

## Catálogo de melhorias

| # | Melhoria | Status |
|---|----------|--------|
| 1 | Registry de agentes | ✅ `lib/agents/registry.ts` |
| 2 | Orchestrator de ciclo | ✅ `lib/agents/orchestrator.ts` |
| 3 | Debug loop máx. 6 | ✅ `lib/agents/loop.ts` |
| 4 | AgentResult\<T\> | ✅ `lib/agents/types.ts` |
| 5 | Tabela `agent_runs` | ✅ `drizzle/0003_agent_runs.sql` |
| 6 | Health-gate pré-ciclo | ✅ `runners/health-gate.ts` |
| 7 | Scout Local Maps | ✅ `runners/scout-local.ts` |
| 8 | ICP Seed Upstash | ✅ `runners/icp-seed.ts` |
| 9 | Enrich seletivo | ✅ via `processLead` (já existia) |
| 10 | UI `/agentes` | ✅ sala de controle |
| 11 | Integração Leads | ✅ revalidate `/leads` |
| 12 | Relatório de ciclo | ✅ UI + JSON em `agent_runs` |
| 13 | Nav + command palette | ✅ |
| 14 | Docs + `pnpm health:rapid` | ✅ |

## Como usar

1. Login no TACOCLIP  
2. Abra **Agentes**  
3. **Rodar ciclo completo** (hub + query + scout)  
4. Veja report + tabela de runs  
5. Confira leads em **/leads**

## Diagnóstico APIs

```bash
cd C:\Users\Marcio\tacoclip1\extracted
node scripts/probe-rapid-upstash.cjs
# ou
pnpm health:rapid
```

## SQL

```bash
# Neon / psql
# cole drizzle/0003_agent_runs.sql
```

## Loop de engenharia

```
health → icp_seed → scout_local? → verifier → enricher? → scorer → persister → report
```

Fases recuperáveis usam debug loop (≤6) com backoff; 401 permanente não retenta.
