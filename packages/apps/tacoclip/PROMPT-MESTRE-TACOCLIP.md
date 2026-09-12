# PROMPT MESTRE — TACOCLIP (TACO Assessoria)

**Uso:** cole este bloco em um agente de engenharia/design para analisar, refinar ou evoluir o projeto.  
**Data de consolidação:** 2026-07-17  
**Repo local:** `C:\Users\Sheena\tacoclip1\extracted`  
**Produção:** `https://tacoclip1.vercel.app`  
**GitHub:** `sheenabrantleybfl8f-png/tacoclip` (remoto pode exigir auth)

---

## 1. Visão do produto

**TACOCLIP** é o SaaS único da **TACO Assessoria de Comunicação**:

- Clipagem e monitoramento de imprensa de Santa Catarina  
- CRM de agência (clientes, pipeline, projetos, leads)  
- Google Drive como **fonte da verdade** de arquivos (Épico B)  
- Agentes de inteligência (CEO, Drive Extract, scout, score, chat Lu Toledo)  
- Deploy único na **Vercel Hobby** sob domínio canônico **tacoclip1.vercel.app**

**Usuários:** poucas contas (max 2 no Better Auth); Drive só com `tacoassessoria@gmail.com`.

---

## 2. Stack técnica

| Camada | Tecnologia |
|--------|------------|
| Framework | Next.js 16 App Router |
| UI | React 19, Tailwind 4, shadcn/base-ui |
| Auth | Better Auth (e-mail/senha), MAX_USERS=2 |
| DB | Neon Postgres + Drizzle ORM |
| Drive | Google OAuth2, tokens AES-GCM, admin-only |
| IA | Groq (chat), Upstash Vector (ICP), RapidAPI |
| Package | pnpm |
| Host | Vercel project `tacoclip1` |

**Não usar Supabase** salvo requisito explícito de realtime/storage fora do Drive.

---

## 3. Design system (obrigatório)

### Cores
- Accent: `#FF9900` (CTAs, active, KPI, LIVE)  
- Surfaces dark: void `#000000`, base `#353535`  
- Surfaces light: void `#F4F4F4`, card `#FFFFFF`  
- Text: dark `#FFFFFF` / light `#1A1A1A`  
- Secondary brand surface: `#353535`  
- **Sem** green/red rainbow, gradients, soft shadows, LED, glass  

### UX
- Mission control / Tesla / xAI: minimalismo funcional  
- Radius max 4–6px  
- Tipografia Inter + mono (JetBrains Mono)  
- Grid 8px, densidade alta  
- AI transparente: confiança % + razão quando houver AI UI  
- **Toggle Claro | Escuro** no shell (`tacoclip-theme` no localStorage)

### Shell
- Rail lateral: Comando, Feed, Pipeline, Clientes, Leads, Projetos, Inteligência, Busca, Social, Agentes, Fontes, Integrações, Sistema  
- Top bar: breadcrumb mono · ⌘K · theme toggle · LIVE · Coletar · Sair  

---

## 4. Rotas principais

| Rota | Função |
|------|--------|
| `/dashboard` | Comando (AI Brief + métricas clipping 14d) |
| `/` | Feed de menções |
| `/busca` | Busca inteligente semântica |
| `/inteligencia` | Chat Lu Toledo (Groq + tools) |
| `/clientes`, `/clientes/[id]` | CRM clientes + Drive folder |
| `/pipeline` | Kanban projetos |
| `/projetos`, `/projetos/[id]` | Lista/detalhe projetos |
| `/leads` | ICP + score multi-agente |
| `/agentes` | Registry + ciclo intelligence |
| `/social` | Instagram comments API |
| `/fontes` | Catálogo veículos SC |
| `/integracoes` | Google Drive OAuth + STRICT |
| `/configuracoes` | Org, membros, feature flags |
| `/sign-in`, `/sign-up` | Auth |

---

## 5. Segurança Drive (STRICT)

Env produção relevantes:
```
DRIVE_ENABLED=true
DRIVE_STRICT_MODE=true
DRIVE_ALLOWED_EMAILS=tacoassessoria@gmail.com
DRIVE_FULL_ACCESS=false
GOOGLE_GMAIL_ENABLED=false
DRIVE_MEMBERS_CAN_SYNC=false
GOOGLE_CLIENT_ID=…lo0rn81…
GOOGLE_CLIENT_SECRET=… (validar sempre no Google)
GOOGLE_DRIVE_REDIRECT_URI=https://tacoclip1.vercel.app/api/drive/callback
BETTER_AUTH_URL=https://tacoclip1.vercel.app
AUTH_MAX_USERS=2
AUTH_SESSION_DAYS=3
```

Regras:
- Fail-closed em e-mail Google  
- Tokens cifrados, nunca no browser  
- Conectar/sync = admin/owner  
- Domínio OAuth autorizado: `vercel.app`  
- Redirect: `https://tacoclip1.vercel.app/api/drive/callback`  
- Drive API deve estar ENABLE no projeto GCP `237479387457`  

---

## 6. Dados e agentes CEO

- Script inventário/tarefas: `scripts/ceo-drive-mission.cjs`  
- Seed CRM a partir do Drive: `scripts/ceo-seed-crm.cjs`  
- Artefatos: `CEO-DRIVE-MISSAO.md`, `CEO-CRM-SEED.json`  
- Inventário típico: ~9k arquivos Drive, dezenas de clientes seedados no CRM  
- Persona CEO: análise de tarefas e prioridades, sem inventar dados de cliente

---

## 7. Regras para qualquer agente que mexer no código

1. **Não quebrar** auth, multi-tenant (`organizationId`), Drive tokens.  
2. **Não inventar** métricas, textos de negócio ou features sem pedido.  
3. UI: só paleta TACO + toggle claro/escuro; sem cores extras.  
4. Preferir `vercel deploy` / prebuilt; domínio canônico **tacoclip1.vercel.app**.  
5. Local: `node node_modules/next/dist/bin/next dev --port 3000 --hostname 127.0.0.1`  
6. Atalho Desktop: `ABRIR-TACOCLIP-LOCAL.bat`  
7. Design agent: `/taco-designer` + `DESIGN-SYSTEM-MISSION-CONTROL-2027.md`  

---

## 8. Débitos conhecidos

- Deploys Vercel do projeto `tacoclip1` às vezes ficam em **BUILDING/UNKNOWN** e não aceitam alias até Ready  
- Groq keys no env podem estar inválidas (401) — chat IA depende disso  
- `pnpm install` local já ok; builds longos na Vercel  
- Hardcoded `text-white` / `#2a2a2a` em algumas páginas ainda — preferir tokens semânticos para light mode perfeito  
- GitHub push pode falhar (repo private / auth)  

---

## 9. Prompt de tarefa (copiar para executar)

```
Você atua no desenvolvimento e design do TACOCLIP (TACO Assessoria).

Stack: Next.js 16, Better Auth, Neon+Drizzle, Google Drive OAuth STRICT,
Vercel, design Mission Control (#FF9900, #353535, #FFFFFF) com toggle claro/escuro.

Objetivo: [DESCREVA AQUI]

Restrições:
- Não remover features nem alterar dados de negócio existentes sem pedido.
- Manter segurança Drive (só tacoassessoria@gmail.com, admin-only, tokens cifrados).
- UI monócroma TACO, radius ≤6px, sem gradients/soft shadows/rainbow.
- Código em C:\Users\Sheena\tacoclip1\extracted
- Produção: tacoclip1.vercel.app

Ao terminar: listar arquivos mudados, como testar em http://127.0.0.1:3000, e riscos.
```

---

## 10. Checklist de qualidade (release)

- [ ] Sign-in dark e light  
- [ ] Shell + theme toggle persiste após reload  
- [ ] `/dashboard` AI Brief + KPIs  
- [ ] Feed, Pipeline, Clientes, Leads, Agentes  
- [ ] Integrações Drive connected + STRICT  
- [ ] Nenhum secret no git  
- [ ] `tsc --noEmit` limpo  

---

*Documento gerado para análise e refinamento pelo owner do projeto.*
