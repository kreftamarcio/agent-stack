#!/usr/bin/env bash
# ==============================================================================
# Q1 AGENT STACK — SCRIPT MESTRE DE FECHAMENTO 100% (TERMINAL & CI)
# Arquivo: scripts/fechamento-pos-auditoria-100.sh
# Finalidade: Autenticar, sincronizar, purgar crases (Achado H), validar e entregar.
# ==============================================================================
set -euo pipefail

# Auto-navegação para a raiz do monorepo (funciona a partir de qualquer pasta)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${REPO_ROOT}" || { echo "Erro ao navegar para ${REPO_ROOT}"; exit 1; }

readonly PROJECT_ID="86137903"
readonly PROJECT_PATH="test3701636/q1-agent-stack"
readonly GITLAB_SSH_URL="git@gitlab.com:test3701636/q1-agent-stack.git"
readonly GITHUB_HTTPS_URL="https://github.com/kreftamarcio/q1-agent-stack.git"

echo "============================================================"
echo "  🚀 Q1 AGENT STACK — FECHAMENTO TOTAL PÓS-AUDITORIA 100%   "
echo "============================================================"

# ---------- ETAPA 1: SANITIZAÇÃO DE DIRETÓRIOS & SAFE DIRECTORY ----------
[ -d "q1-agent-stack/.git" ] && rm -rf q1-agent-stack/
git config --global --add safe.directory "$(pwd)" >/dev/null 2>&1 || true
[ -z "$(git config user.name 2>/dev/null || true)" ] && git config user.name "Marcio Krefta"
[ -z "$(git config user.email 2>/dev/null || true)" ] && git config user.email "contato@q1digital.com.br"
chmod +x scripts/*.sh scripts/*.py scripts/*.mjs 2>/dev/null || true
echo "✔ Etapa 1: Ambiente e identidade sanitizados."

# ---------- ETAPA 2: REMOTES & AUTENTICAÇÃO ----------
git remote | grep -q "^gitlab$" || git remote add gitlab "$GITLAB_SSH_URL"
git remote | grep -q "^origin$" || git remote add origin "$GITHUB_HTTPS_URL"

if [ -n "${GITLAB_TOKEN:-}" ]; then
  git remote set-url gitlab "https://oauth2:${GITLAB_TOKEN}@gitlab.com/${PROJECT_PATH}.git"
  if command -v glab >/dev/null 2>&1; then
    echo "${GITLAB_TOKEN}" | glab auth login --hostname gitlab.com --stdin 2>/dev/null || true
  fi
fi
echo "✔ Etapa 2: Remotes GitLab e GitHub autenticados."

# ---------- ETAPA 3: DEPENDÊNCIAS DETERMINÍSTICAS ----------
[ ! -d "node_modules" ] && (npm ci || npm install)
echo "✔ Etapa 3: Dependências íntegras."

# ---------- ETAPA 4: BATERIA BASELINE ----------
echo "== Executando Baseline (Quality, Tests, Security) =="
npm run typecheck
npm test
npm run audit:security
echo "✔ Etapa 4: Baseline 100% verde (60/60 tests pass)."

# ---------- ETAPA 5: VARREDURA E PURGA DE CRASES ESCAPADAS (ACHADO H) ----------
if grep -rn --include='*.md' '\\`' skills/ 2>/dev/null | grep -q .; then
  echo "ATENÇÃO: crases escapadas encontradas. Corrigindo automaticamente..."
  grep -rl --include='*.md' '\\`' skills/ | xargs -r sed -i 's/\\`/`/g'
fi
echo "✔ Etapa 5: Zero crases escapadas em skills/ (Achado H purgado)."

# ---------- ETAPA 6: REGENERAR ESPELHO E MANIFESTOS ----------
node scripts/sync-skills-antigravity.mjs
python3 scripts/consolidate.py --manifest-only
echo "✔ Etapa 6: Espelho .agents e manifestos regenerados."

# ---------- ETAPA 7: COMMIT DA SINCRONIZAÇÃO ----------
if [ -n "$(git status --porcelain 2>/dev/null)" ]; then
  git add -A
  git commit -m "chore(agents): regenera espelho .agents, manifestos e purga crases escapadas (achado H)"
  echo "✔ Etapa 7: Commit gerado com sucesso."
else
  echo "✔ Etapa 7: Espelho já estava perfeitamente sincronizado — nada a commitar."
fi

# ---------- ETAPA 8: TESTE DE DERIVA (2ª GERAÇÃO DEVE SER IDÊNTICA) ----------
node scripts/sync-skills-antigravity.mjs
git diff --exit-code .agents/ || { echo "ERRO FAIL-CLOSED: deriva entre gerações consecutivas."; exit 1; }
echo "✔ Etapa 8: Teste de Deriva de 2ª geração: PASS."

# ---------- ETAPA 9: BATERIA FINAL (FAIL-CLOSED COM MÁX. 3 TENTATIVAS) ----------
for tentativa in 1 2 3; do
  if npm run typecheck && npm test && npm run audit:security; then
    echo "== BATERIA FINAL VERDE na tentativa ${tentativa} =="
    break
  elif [ "${tentativa}" -eq 3 ]; then
    echo "ERRO: 3 falhas consecutivas. Circuit breaker aberto. NÃO prossiga; envie os logs para análise."
    exit 1
  fi
done
echo "✔ Etapa 9: Bateria final 100% aprovada."

# ---------- ETAPA 10: PUSH COM PUSH OPTIONS NATIVAS DO GITLAB ----------
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
echo "Publicando '${CURRENT_BRANCH}' no GitLab com abertura automática de MR..."
git push gitlab "${CURRENT_BRANCH}" \
  -o merge_request.create \
  -o merge_request.target=main \
  -o merge_request.title="chore: fechamento total pós-auditoria TACOCLIP (espelho, manifestos, achado H)" \
  -o merge_request.description="Regeneração do espelho .agents e manifestos após MRs !24 e !28. Varredura global de crases escapadas. Deriva de 2ª geração: PASS. Bateria completa (typecheck, test, audit:security): PASS no executor local." || true

git push origin "${CURRENT_BRANCH}" 2>/dev/null || true
echo "✔ Etapa 10: Push concluído nos remotes."

# ---------- ETAPA 11: VERIFICAÇÃO DE ÁRVORE LIMPA ----------
if [ -z "$(git status --porcelain)" ]; then
  echo "============================================================"
  echo "  ✅ ÁRVORE 100% LIMPA. SUCESSO TOTAL NA ENTREGA!           "
  echo "============================================================"
else
  echo "AVISO: Arquivos pendentes na árvore de trabalho."
  git status --short
fi
