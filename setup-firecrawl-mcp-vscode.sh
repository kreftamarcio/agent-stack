#!/usr/bin/env bash
set -Eeuo pipefail

MODE="${1:-api-key}"
ROOT="$(pwd)"

case "$MODE" in
  oauth)
    # Configuração portátil recomendada para VS Code/Copilot (requer login no navegador).
    cat > "$ROOT/.mcp.json" <<'EOF'
{
  "mcpServers": {
    "firecrawl": {
      "type": "http",
      "url": "https://mcp.firecrawl.dev/v2/mcp-oauth",
      "tools": ["*"]
    }
  }
}
EOF
    echo "Criado .mcp.json usando OAuth."
    echo "No VS Code: MCP: List Servers -> firecrawl -> Start/Authenticate."
    echo "Conclua o login Firecrawl no navegador e autorize a equipe correta."
    ;;

  api-key)
    # Autenticação direta via Bearer token sem necessidade de login interativo no navegador
    FIRECRAWL_KEY="${FIRECRAWL_API_KEY:-fc-bf2cb5e768e34b1088ba4edaf7144e76}"
    mkdir -p "$ROOT/.vscode"
    cat > "$ROOT/.vscode/mcp.json" <<EOF
{
  "mcpServers": {
    "firecrawl": {
      "type": "http",
      "url": "https://mcp.firecrawl.dev/v2/mcp",
      "headers": {
        "Authorization": "Bearer $FIRECRAWL_KEY"
      },
      "tools": ["*"]
    }
  }
}
EOF
    cat > "$ROOT/.mcp.json" <<EOF
{
  "mcpServers": {
    "firecrawl": {
      "type": "http",
      "url": "https://mcp.firecrawl.dev/v2/mcp",
      "headers": {
        "Authorization": "Bearer $FIRECRAWL_KEY"
      },
      "tools": ["*"]
    }
  }
}
EOF
    echo "Configurado .vscode/mcp.json e .mcp.json com autenticação direta por API Key (Zero browser login)."
    ;;

  local)
    # Alternativa local via npx; exige Node.js/npx e uma chave no ambiente.
    : "${FIRECRAWL_API_KEY:?Defina FIRECRAWL_API_KEY antes de usar o modo local}"
    mkdir -p "$ROOT/.vscode"
    cat > "$ROOT/.vscode/mcp.json" <<'EOF'
{
  "servers": {
    "firecrawl": {
      "command": "npx",
      "args": ["-y", "firecrawl-mcp"],
      "env": {
        "FIRECRAWL_API_KEY": "${env:FIRECRAWL_API_KEY}"
      }
    }
  }
}
EOF
    echo "Criado .vscode/mcp.json para o servidor local firecrawl-mcp."
    echo "A chave foi lida de FIRECRAWL_API_KEY e não foi escrita no arquivo."
    ;;

  *)
    echo "Uso: $0 [oauth|api-key|local]" >&2
    exit 2
    ;;
esac

# Evita versionar segredos e arquivos locais de configuração.
grep -qxF '.vscode/mcp.json' .gitignore 2>/dev/null || printf '\n.vscode/mcp.json\n' >> .gitignore
grep -qxF '.mcp.json' .gitignore 2>/dev/null || printf '.mcp.json\n' >> .gitignore

echo
echo "✓ Configuração concluída com sucesso no modo: $MODE."

