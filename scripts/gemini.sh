#!/usr/bin/env bash
PROJECT_DIR="/home/marcio/.gemini/antigravity-ide/scratch/q1-agent-stack"
exec /home/marcio/.local/bin/node --env-file="$PROJECT_DIR/.env" "$PROJECT_DIR/node_modules/.bin/tsx" "$PROJECT_DIR/scripts/run-gemini.ts" "$@"
