# TACOCLIP unificado (1 projeto Vercel Hobby)

**Data:** 2026-07-16

## Decisão

`taco-agency` e `tacoclip1` viraram **um único app**:

| Antes | Agora |
|-------|--------|
| `tacoclip1` = clipping | **TACOCLIP** = clipping + agência |
| `taco-agency` = CRM isolado | **Absorvido** — código de referência em `C:\Users\Marcio\taco-agency` |

**Deploy único** no Hobby da Vercel (economiza slot de projeto).

## Pasta canônica

```
C:\Users\Marcio\tacoclip1\extracted
```

## O que entrou da agência

- Clientes / Pipeline / Projetos (já no tacoclip Épico A)
- Multi-tenant + RBAC (`requireOrg`, memberships)
- Drive / e-mail / WhatsApp via feature flags
- **Configurações** (`/configuracoes`) — org, membros, features (portado do taco-agency)

## O que NÃO se mescla

- Auth.js (NextAuth Google) do taco-agency → TACOCLIP usa **Better Auth**
- Schema `users`/`clients` do agency → TACOCLIP usa Better Auth `user` + `agency_clients` / `agency_projects`

## Vercel

1. Manter **só** o projeto TACOCLIP na conta Hobby
2. Se existir projeto `taco-agency` na Vercel: **remover ou pausar** (não precisa de 2 deploys)
3. Root Directory: pasta do app Next (`extracted` ou repo root, conforme o git)

## Dev local

```bash
cd C:\Users\Marcio\tacoclip1\extracted
pnpm install
pnpm dev
```

## Arquivo legado

`C:\Users\Marcio\taco-agency` permanece no disco como **referência/arquitetura** (`ARCHITECTURE.md`), sem deploy separado.
