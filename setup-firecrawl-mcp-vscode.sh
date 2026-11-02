#!/usr/bin/env bash
set -Eeuo pipefail

MODE="${1:-oauth}"
ROOT="$(pwd)"

case "$MODE" in
  oauth)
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
    ;;

  api-key)
    : "${FIRECRAWL_API_KEY:?Defina FIRECRAWL_API_KEY no ambiente antes de usar o modo api-key}"
    mkdir -p "$ROOT/.vscode"
    cat > "$ROOT/.vscode/mcp.json" <<EOF
{
  "mcpServers": {
    "firecrawl": {
      "type": "http",
      "url": "https://mcp.firecrawl.dev/v2/mcp",
      "headers": {
        "Authorization": "Bearer $FIRECRAWL_API_KEY"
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
        "Authorization": "Bearer $FIRECRAWL_API_KEY"
      },
      "tools": ["*"]
    }
  }
}
EOF
    echo "Configurado .vscode/mcp.json e .mcp.json via FIRECRAWL_API_KEY."
    ;;

  local)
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
    ;;

  *)
    echo "Uso: $0 [oauth|api-key|local]" >&2
    exit 2
    ;;
esac

grep -qxF '.vscode/mcp.json' .gitignore 2>/dev/null || printf '\n.vscode/mcp.json\n' >> .gitignore
grep -qxF '.mcp.json' .gitignore 2>/dev/null || printf '.mcp.json\n' >> .gitignore

echo "Configuração concluída no modo: $MODE."
