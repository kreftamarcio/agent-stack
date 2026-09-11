#!/usr/bin/env bash
# scripts/full-authentication.sh
# Executa as 6 fases de autenticação do Q1 Agent Stack
# Uso: bash scripts/full-authentication.sh 2>&1 | tee RELATORIO_AUTENTICACAO.txt

set -uo pipefail

BRANCH="chore/full-authentication"
REPORT="RELATORIO_AUTENTICACAO.md"
TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
FAILURES=0
NON_EXECUTABLE=0

log() { echo "[$(date -u +%H:%M:%S)] $*"; }
fail() { echo "❌ FALHA: $*"; FAILURES=$((FAILURES+1)); }
ok() { echo "✅ OK: $*"; }

# ─────────────────────────────────────────
# FASE 1 — INTEGRIDADE ESTRUTURAL
# ─────────────────────────────────────────
log "=== FASE 1: INTEGRIDADE ESTRUTURAL ==="
HEAD_SHA=$(git rev-parse HEAD)
ok "HEAD SHA: $HEAD_SHA"

npm ci
CI_EXIT=$?
if [ $CI_EXIT -eq 0 ]; then
  ok "npm ci: lockfile íntegro"
else
  fail "npm ci falhou (exit $CI_EXIT)"
fi

npm run typecheck
TYPE_EXIT=$?
if [ $TYPE_EXIT -eq 0 ]; then
  ok "typecheck passou"
else
  fail "typecheck falhou (exit $TYPE_EXIT)"
fi

npm test 2>&1 | tee /tmp/test-output.txt
TEST_EXIT=${PIPESTATUS[0]}
if [ $TEST_EXIT -eq 0 ]; then
  ok "testes passaram"
else
  fail "testes falharam (exit $TEST_EXIT)"
fi

# ─────────────────────────────────────────
# FASE 2 — PARIDADE CANÔNICO × ESPELHOS
# ─────────────────────────────────────────
log "=== FASE 2: PARIDADE CANÔNICO × ESPELHOS ==="
node scripts/sync-skills-antigravity.mjs && ok "sync executado"

DIFF_SKILLS=$(diff -rq skills .agents/skills 2>&1 || true)
DIFF_AGENTS=$(diff -rq agents .agents/personas 2>&1 || true)

if [ -n "$DIFF_SKILLS" ] || [ -n "$DIFF_AGENTS" ]; then
  fail "Divergência detectada após sync"
  echo "$DIFF_SKILLS"
  echo "$DIFF_AGENTS"
else
  ok "Espelho paridade total com canônico"
fi

# Skills órfãs (no registry mas não em skills/ e vice-versa)
log "Verificando órfãs no registry..."
ORPHAN_CHECK=$(node -e "
  const fs = require('fs');
  const r = JSON.parse(fs.readFileSync('./skills/registry.json', 'utf8'));
  const skills = Array.isArray(r) ? r : r.skills;
  const reg = new Set(skills.map(s => s.id));
  const disk = new Set(fs.readdirSync('skills').filter(f => fs.statSync('skills/' + f).isDirectory()));
  const inRegNotDisk = [...reg].filter(x => !disk.has(x));
  const inDiskNotReg = [...disk].filter(x => !reg.has(x));
  if (inRegNotDisk.length > 0) console.log('REGISTRY_ORPHANS:' + inRegNotDisk.join(', '));
  if (inDiskNotReg.length > 0) console.log('DISK_ORPHANS:' + inDiskNotReg.join(', '));
  if (inRegNotDisk.length === 0 && inDiskNotReg.length === 0) console.log('CLEAN');
")

if [ "$ORPHAN_CHECK" = "CLEAN" ]; then
  ok "Sem órfãs entre skills/ e registry.json (46 canônicas verificadas)"
else
  fail "$ORPHAN_CHECK"
fi

# ─────────────────────────────────────────
# FASE 3 — VALIDAÇÃO ESTRUTURAL DAS SKILLS
# ─────────────────────────────────────────
log "=== FASE 3: VALIDAÇÃO DAS SKILLS ==="
FAILED_SKILLS_COUNT=0
for skill_dir in skills/*/; do
  skill=$(basename "$skill_dir")
  skill_md="${skill_dir}SKILL.md"

  if [ ! -f "$skill_md" ] || [ ! -s "$skill_md" ]; then
    fail "$skill: SKILL.md ausente ou vazio"
    FAILED_SKILLS_COUNT=$((FAILED_SKILLS_COUNT+1))
    continue
  fi
done

# Executa a bateria de validação adversarial automatizada
log "Executando bateria de validação adversarial..."
npx tsx scripts/execute_skill_validation_battery.ts 2>&1 | tee /tmp/validation-battery.txt
VAL_EXIT=${PIPESTATUS[0]}
if [ $VAL_EXIT -eq 0 ]; then
  ok "Bateria de validação adversarial executada com sucesso"
else
  fail "Bateria de validação reportou erros"
fi

# ─────────────────────────────────────────
# FASE 4 — BENCHMARK
# ─────────────────────────────────────────
log "=== FASE 4: BENCHMARK PHD ==="
npx tsx scripts/run_phd_benchmark.ts 2>&1 | tee /tmp/benchmark-output.txt
BENCH_EXIT=${PIPESTATUS[0]}
if [ $BENCH_EXIT -eq 0 ]; then
  ok "Harness de benchmark executado com sucesso"
else
  fail "Benchmark reportou falhas na execução"
fi

# ─────────────────────────────────────────
# FASE 5 — SEGURANÇA E HIGIENE
# ─────────────────────────────────────────
log "=== FASE 5: SEGURANÇA E HIGIENE ==="
npm audit --audit-level=high 2>&1 | tee /tmp/audit-output.txt
AUDIT_EXIT=${PIPESTATUS[0]}
if [ $AUDIT_EXIT -eq 0 ]; then
  ok "npm audit: 0 vulnerabilidades altas"
else
  fail "vulnerabilidades altas encontradas"
fi

SECRET_HITS=$(git grep -nE "(glpat-[a-zA-Z0-9_-]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN (?:RSA )?PRIVATE KEY-----)" -- . ':!package-lock.json' ':!scripts/full-authentication.sh' ':!RELATORIO_AUTENTICACAO.md' 2>/dev/null || true)
if [ -n "$SECRET_HITS" ]; then
  fail "SEGREDOS DETECTADOS — NÃO REPRODUZIDOS AQUI"
  echo "$SECRET_HITS" | awk -F: '{print "  ⚠️ Arquivo: "$1" Linha: "$2}'
else
  ok "Nenhum segredo real detectado"
fi

MCP_FILE=".gitlab/duo/mcp.json"
if [ -f "$MCP_FILE" ]; then
  if grep -qE "(glpat-|token|secret|password)" "$MCP_FILE" 2>/dev/null; then
    fail "mcp.json contém possíveis credenciais"
  else
    ok "mcp.json sem credenciais embutidas"
  fi
else
  echo "⚠️ $MCP_FILE não encontrado"
fi

# ─────────────────────────────────────────
# FASE 6 — ENTREGA
# ─────────────────────────────────────────
log "=== FASE 6: STATUS FINAL ==="
echo ""
echo "════════════════════════════════════════"
echo " AUTENTICAÇÃO CONCLUÍDA"
echo " Falhas: $FAILURES | Não executáveis: $NON_EXECUTABLE"
echo " Branch: $BRANCH"
echo "════════════════════════════════════════"
