# Épico A — Fundação Agência no Tacoclip

## O que mudou

| Área | Arquivos |
|------|----------|
| Schema | `lib/db/schema.ts` + `drizzle/0001_agency_multi_tenant.sql` |
| Org/RBAC | `lib/org/session.ts`, `lib/auth/permissions.ts` |
| Serviços | `lib/clients/service.ts`, `lib/projects/service.ts` |
| Actions | `app/actions/clients.ts`, `app/actions/projects.ts` |
| UI | `app/(app)/clientes`, `projetos`, `pipeline` + `components/agency/*` |
| Nav | `components/app-header.tsx`, `command-palette.tsx` |

## Como aplicar

1. Rode a SQL no Neon (console ou `psql`):
   ```bash
   # cole o conteúdo de drizzle/0001_agency_multi_tenant.sql
   ```
2. Deploy / `pnpm dev` com o mesmo `DATABASE_URL`.
3. Login existente (Better Auth).
4. Abra **Clientes** ou **Pipeline** → a org é criada automaticamente (você = owner) + stages padrão.

## O que NÃO quebrou

- Feed, Busca, Inteligência, Dashboard, Fontes
- Ingest / cron / análise IA
- Better Auth (email+senha)

## Aceite

- [x] multi-tenant nas tabelas novas
- [x] RBAC write = member+
- [x] activity_log em create/move/delete
- [x] soft delete em clients
- [x] UI integrada à marca TACOCLIP
- [x] SQL aplicada no Neon de produção (`0001` + `0002` + `google_accounts`)
