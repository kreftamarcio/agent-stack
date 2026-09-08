# Épico B — Google Drive OAuth + pastas reais

## Entrega

| Área | Arquivos |
|------|----------|
| OAuth | `lib/drive/oauth.ts`, `lib/drive/crypto.ts` |
| API Drive | `lib/drive/api.ts` |
| Service | `lib/drive/service.ts` (ensure cliente/projeto) |
| Routes | `GET /api/drive/auth`, `GET /api/drive/callback` |
| Actions | `app/actions/drive.ts` |
| UI | `/integracoes`, botões em cliente/projeto |

## Setup Google Cloud + Vercel (produção — sem Cloudflare)

Hospedagem alvo: **Vercel** — domínio real: **`https://tacoclip1.vercel.app`**  
Produção oficial: `tacoclip1.vercel.app` (alias: `v0-project-eight-mocha-68.vercel.app`).

1. Console: https://console.cloud.google.com/home/dashboard?project=tacoclip-dev  
2. Ative **Google Drive API**  
3. OAuth consent: **Externo** + **Testando** + usuário `tacoassessoria@gmail.com`  
4. **Credentials** → OAuth 2.0 Client ID (Web application)  

### Google OAuth — URIs (Vercel + local opcional)

**Origens JavaScript autorizadas:**
```
https://tacoclip1.vercel.app
http://127.0.0.1:3010
```

**URIs de redirecionamento autorizados:**
```
https://tacoclip1.vercel.app/api/drive/callback
http://127.0.0.1:3010/api/drive/callback
```

### Env na Vercel (Project → Settings → Environment Variables)

```env
BETTER_AUTH_URL=https://tacoclip1.vercel.app
GOOGLE_CLIENT_ID=....apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=....
GOOGLE_DRIVE_REDIRECT_URI=https://tacoclip1.vercel.app/api/drive/callback
DRIVE_ENABLED=true
```

(mais o restante já usado: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `CRON_SECRET`, RapidAPI, Upstash…)

### Env local (opcional)

```env
BETTER_AUTH_URL=http://127.0.0.1:3010
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_DRIVE_REDIRECT_URI=http://127.0.0.1:3010/api/drive/callback
DRIVE_ENABLED=true
```

5. Redeploy na Vercel → login no TACOCLIP → **Integrações** → **Conectar Google Drive**  
   Link direto: `https://tacoclip1.vercel.app/api/drive/auth`

## Estrutura canônica

```
TACOCLIP /
  Clientes /
    {Nome do Cliente} /
      01-Briefing
      02-Producao
      03-Aprovados
      04-Publicados
      Projetos /
        {Nome do Projeto} /
          Assets
          Entregas
          Aprovacoes
```

## Regras

- Drive = fonte da verdade; Postgres só `driveFolderId`
- Automação **nunca** trava createClient / createProject
- Refresh token criptografado (AES-256-GCM)
- Scope: `drive.file` (só arquivos/pastas do app)

## Aceite

- [x] OAuth connect/disconnect por org
- [x] Root TACOCLIP + Clientes na conexão
- [x] Ensure pasta cliente + subpastas
- [x] Ensure pasta projeto sob Projetos
- [x] UI /integracoes + botões detalhe
- [ ] Credenciais Google do usuário no `.env` (ação manual)
- [ ] Teste OAuth real após colar CLIENT_ID/SECRET
