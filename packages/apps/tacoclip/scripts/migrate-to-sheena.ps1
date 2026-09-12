# Migração TACOCLIP → conta Vercel do kreftamarcio
# Pré-requisito: npx vercel login  (conta kreftamarcio / krefta)
# Uso: powershell -ExecutionPolicy Bypass -File scripts/migrate-to-kreftamarcio.ps1

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

Write-Host "=== TACOCLIP migration ==="
$who = npx vercel whoami 2>&1 | Out-String
Write-Host "whoami: $who"
if ($who -match "Error|not logged") {
  Write-Host "ERRO: faça 'npx vercel login' com a conta kreftamarcio e rode de novo."
  exit 1
}

# Projeto canônico
$ProjectName = "tacoclip1"

# Criar ou linkar
npx vercel project add $ProjectName 2>&1 | Out-Host
npx vercel link --project $ProjectName --yes 2>&1 | Out-Host

# SSO off
npx vercel project protection disable $ProjectName --sso 2>&1 | Out-Host

# Envs
node scripts/push-vercel-envs.cjs

# Deploy produção forçado sem cache (CLI)
Write-Host "=== DEPLOY PRODUCTION ==="
npx vercel deploy --prod --force --yes 2>&1 | Tee-Object -Variable depOut
$depOut | Out-String | Write-Host

# Alias domínio
if ($depOut -match 'https://([a-z0-9-]+\.vercel\.app)') {
  $url = "https://$($matches[1])"
  Write-Host "Aliasing $url -> tacoclip1.vercel.app"
  npx vercel alias set $url tacoclip1.vercel.app 2>&1 | Out-Host
}

Write-Host "=== DONE ==="
npx vercel ls $ProjectName 2>&1 | Select-Object -First 15
Write-Host "App: https://tacoclip1.vercel.app"
Write-Host "Dashboard: https://vercel.com/dashboard"
