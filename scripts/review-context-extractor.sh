#!/usr/bin/env bash
# ==============================================================================
# Q1 Digital — Code Review Context & Knowledge Base Extractor
# Padrão POSIX estrito, fail-safe, regex higienizado e proteção contra quebra de sintaxe.
# ==============================================================================

set -o pipefail

# 1. Determinar raiz do repositório
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT" || exit 1

# 2. Auto-recuperação de estrutura: garantir diretórios canônicos
if [ ! -d "knowledge-base" ] && [ -d "docs/brain-knowledge-base" ]; then
  mkdir -p "knowledge-base"
  cp -f docs/brain-knowledge-base/index.md knowledge-base/index.md 2>/dev/null || true
fi

if [ ! -d "repo-knowledge" ] && [ -d "docs/brain-knowledge-base" ]; then
  mkdir -p "repo-knowledge"
  cp -f docs/brain-knowledge-base/index.md repo-knowledge/index.md 2>/dev/null || true
fi

# Diretórios canônicos candidatos para conhecimento
TARGET_DIRS=()
for dir in "knowledge-base" "repo-knowledge" "docs/brain-knowledge-base" ".agents/skills"; do
  if [ -d "$dir" ]; then
    TARGET_DIRS+=("$dir")
  fi
done

# 3. Padrão regex canônico, seguro e testado
SAFE_PATTERN="(clickup|crit[eé]rios? de aceite|acceptance criteria|pull request|code review|CU-[A-Za-z0-9_-]+|#[0-9a-z]{7,10}|z9c630k7y2)"

# Se argumentos forem fornecidos, higienizar e validar
RAW_INPUT_PATTERN="${1:-$SAFE_PATTERN}"
CUSTOM_PATTERN="$RAW_INPUT_PATTERN"

# Validar se o padrão compila no ripgrep (exit code >= 2 indica erro de sintaxe)
if command -v rg >/dev/null 2>&1; then
  echo "" | rg -e "$CUSTOM_PATTERN" >/dev/null 2>&1
  RG_CODE=$?
  if [ "$RG_CODE" -ge 2 ]; then
    # Tentar autocorreção de erros clássicos de tradução e ranges malformados
    CLEAN_PATTERN=$(echo "$CUSTOM_PATTERN" | sed -E \
      -e 's/\[A-Za-9/\[A-Za-z0-9/g' \
      -e 's/\[a-9/\[a-zA-Z0-9/g' \
      -e 's/\]\]\+/\]\+/g' \
      -e 's/([0-9]\{[0-9]+,\})yu/\1/g' \
      -e 's/yu$//g')
    
    echo "" | rg -e "$CLEAN_PATTERN" >/dev/null 2>&1
    CLEAN_CODE=$?
    if [ "$CLEAN_CODE" -lt 2 ]; then
      CUSTOM_PATTERN="$CLEAN_PATTERN"
    else
      echo "⚠️ [Aviso] Padrão regex fornecido inválido. Recuando com segurança para SAFE_PATTERN canônico." >&2
      CUSTOM_PATTERN="$SAFE_PATTERN"
    fi
  fi
fi

echo "=== [Q1 Review Extractor] Buscando contexto na base de conhecimento ==="
echo "Target Dirs: ${TARGET_DIRS[*]:-nenhum}"
echo "Pattern:     $CUSTOM_PATTERN"
echo "----------------------------------------------------------------------"

# 4. Execução do buscador com suporte a ripgrep e fallback para grep
if [ ${#TARGET_DIRS[@]} -gt 0 ]; then
  if command -v rg >/dev/null 2>&1; then
    rg -n -i "$CUSTOM_PATTERN" "${TARGET_DIRS[@]}" 2>/dev/null | sed -n '1,240p' || true
  else
    grep -E -r -n -i "$CUSTOM_PATTERN" "${TARGET_DIRS[@]}" 2>/dev/null | head -n 240 || true
  fi
else
  echo "⚠️ Nenhum diretório de conhecimento encontrado."
fi

echo "----------------------------------------------------------------------"
echo "=== [Q1 Review Extractor] Índice Canônico da Base de Conhecimento ==="

# 5. Leitura protegida e resiliente do index.md canônico
INDEX_FILE=""
if [ -f "knowledge-base/index.md" ]; then
  INDEX_FILE="knowledge-base/index.md"
elif [ -f "repo-knowledge/index.md" ]; then
  INDEX_FILE="repo-knowledge/index.md"
elif [ -f "docs/brain-knowledge-base/index.md" ]; then
  INDEX_FILE="docs/brain-knowledge-base/index.md"
fi

if [ -n "$INDEX_FILE" ] && [ -f "$INDEX_FILE" ]; then
  echo "Lendo 200 primeiras linhas de $INDEX_FILE:"
  sed -n '1,200p' "$INDEX_FILE"
else
  echo "Aviso: Nenhum arquivo index.md encontrado nos diretórios de conhecimento."
fi

exit 0
