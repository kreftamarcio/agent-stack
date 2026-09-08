# PRODUÇÃO = APENAS tacoclip1.vercel.app

## Google OAuth (client Web ativo)
Origens JavaScript:
  https://tacoclip1.vercel.app

URI de redirecionamento:
  https://tacoclip1.vercel.app/api/drive/callback

Usuários de teste (obrigatório enquanto app em Testing):
  tacoassessoria@gmail.com

## Env Production
BETTER_AUTH_URL=https://tacoclip1.vercel.app
GOOGLE_DRIVE_REDIRECT_URI=https://tacoclip1.vercel.app/api/drive/callback
DRIVE_ENABLED=true

## Domínio no Vercel
O hostname tacoclip1.vercel.app precisa apontar para o deploy NOVO (com /integracoes).
Se ainda estiver no projeto v0 antigo:
1. Conta Vercel do projeto v0 → Domains → REMOVER tacoclip1.vercel.app
2. Projeto com o código novo (CLI: tacoclip1) → alias:
   vercel alias set <deployment-ready> tacoclip1.vercel.app
