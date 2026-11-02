#!/usr/bin/env bash
# start_zero_account_gateway.sh — Inicia o Gateway OpenAI Local Zero-Account (Porta 1337)
# Fornece endpoint OpenAI completo (http://127.0.0.1:1337/v1) para IDEs sem precisar de chave ou login.

echo "=========================================================================="
echo "⚡ INICIANDO GATEWAY LOCAL OPENAI SEM CONTA (PORTA 1337) ⚡"
echo "Compatível com: Continue.dev, VS Code, Cursor, Aider e Python SDK"
echo "Modelos Disponíveis: gpt-4o, claude-3.5-sonnet, deepseek-r1, llama-3.3-70b"
echo "=========================================================================="

python3 -m g4f.api.run --port 1337 --bind 127.0.0.1
