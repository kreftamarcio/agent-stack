# TACOCLIP

Monitor de imprensa de Santa Catarina **+** módulo Agência (clientes, pipeline, timeline).  
**Produto unificado** (2026-07-16): `taco-agency` foi absorvido — **1 app** no Hobby da Vercel.

Ver: [`UNIFICADO.md`](./UNIFICADO.md)

## 🤖 Sistema Multi-Agente de Desenvolvimento

Este projeto está sendo construído por um time de agentes especializados:

- **Especialista em Prompts**
- **Especialista em Desenvolvimento e Arquitetura de Software**
- **Designer Gráfico**
- **Dev Senior WhatsApp Antiban**
- **Dev Senior Mailing + Gmail Antiban**
- **Especialista em Organização de Google Drive**
- **Agente CEO**
- **Agente Executor Fullstack**
- **Agente de Debug** (máximo 6 tentativas)
- **Agente de Refatoração**

Para mais detalhes: [`AGENTES.md`](./AGENTES.md) · Prompt CLI: [`PROMPT-MESTRE.md`](./PROMPT-MESTRE.md)

## O que o produto faz

| Módulo | Status |
|--------|--------|
| Feed de menções + filtros | ✅ Produção |
| Busca inteligente (Groq) | ✅ |
| Chat Inteligência (Lu Toledo) | ✅ |
| Dashboard + Fontes | ✅ |
| Ingest RSS / GNews / GDELT / Bluesky / YT | ✅ |
| **Clientes** multi-tenant | ✅ Épico A |
| **Pipeline** Kanban | ✅ Épico A+ |
| **Projetos** + activity log | ✅ |
| Google Drive pastas | 🔜 Épico B |
| E-mail Resend | 🔜 Épico C |
| WhatsApp | 🔜 Épico D |
| **TACO OS** (tarefas, calendário editorial, produção, releases, site) | ⚠️ Migração 0008 mesclada em `main` (30/07/2026) — schema pronto, **rodar `POST /api/admin/taco-os?migrate=1` para criar as tabelas**; telas ainda não construídas |

## Stack

- **Next.js** (App Router) · React 19 · Tailwind 4 · shadcn/base-ui  
- **Better Auth** (email/senha) · **Neon Postgres** · **Drizzle**  
- **Groq** + Vercel AI SDK · SWR · Framer Motion · Recharts  

## Setup

```bash
cd C:\Users\Marcio\tacoclip1\extracted
cp .env.example .env.local   # se existir; senão use vars do deploy
pnpm install
# Aplicar SQL do módulo Agência no Neon:
#   drizzle/0001_agency_multi_tenant.sql
pnpm dev
```

### Migration Agência (obrigatória uma vez)

Cole e rode no Neon SQL Editor: [`drizzle/0001_agency_multi_tenant.sql`](./drizzle/0001_agency_multi_tenant.sql)

No primeiro acesso a **Clientes** ou **Pipeline**, o sistema cria a organização (você = `owner`) e as etapas padrão.

### Migration TACO OS 0008 (nova, 30/07/2026)

Aplicar via endpoint autenticado (sessão logada ou `Bearer $CRON_SECRET`/`$OPS_TASK_SECRET`):

```bash
curl https://tacoclip1.vercel.app/api/admin/taco-os          # dry-run — confere o que falta
curl -X POST https://tacoclip1.vercel.app/api/admin/taco-os?migrate=1   # aplica
```

Cria: `taco_tasks`, `taco_editorial`, `taco_production`, `taco_releases`, `taco_site_pages` + view `taco_tasks_periodo`.  
Ver `drizzle/0008_taco_os.sql` para o SQL completo e o PR #18 para o histórico de decisão.

## Rotas

| Rota | Função |
|------|--------|
| `/` | Redireciona para `/inteligencia` se logado (não é feed — ver nav "Feed", que aponta para cá) |
| `/busca` | Busca inteligente |
| `/inteligencia` | Chat IA |
| `/clientes` | CRM clientes |
| `/pipeline` | Kanban |
| `/projetos` | Lista + criar projetos |
| `/dashboard` | Métricas clipping |
| `/fontes` | Fontes monitoradas |
| `/configuracoes` | Org, membros, feature flags |
| `/leads` | ICP + score |
| `/integracoes` | Drive e roadmap |
| `/api/admin/taco-os` | Status e migração do TACO OS (GET/POST, autenticado) |

## Princípios

- Evoluir, não reescrever  
- Automação não trava o fluxo  
- Drive = verdade dos arquivos  
- Debug ≤ 6 tentativas  

## Docs

- [`AGENTES.md`](./AGENTES.md) — time e fluxo  
- [`EPICO-A.md`](./EPICO-A.md) — multi-tenant + CRM  
- [`PROMPT-MESTRE.md`](./PROMPT-MESTRE.md) — prompt para CLI Grok  
- [`START-HERE.md`](./START-HERE.md) — clipping original  

---

**TACOCLIP** — clipagem + operação de agência, um produto só.
