#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Q1 AGENT STACK — BASH ORCHESTRATOR FOR REPO CONSOLIDATION
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

echo "=== Q1 Agent Stack Consolidation Engine ==="
echo "Target Root: $ROOT_DIR"

python3 "$SCRIPT_DIR/consolidate.py" "$@"
