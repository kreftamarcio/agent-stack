#!/usr/bin/env bash
# Atalho Executável da Área de Trabalho para o Tri-Engine Hard-Dev
if [ ! -t 0 ] && [ ! -t 1 ] && [ -n "$DISPLAY" ]; then
    exec xfce4-terminal --title="⚡ ANTIGRAVITY IDE — TRI-ENGINE SOBERANO" --geometry=110x36 --hold -e "/home/doido/bin/tri-engine \"$@\""
else
    exec /home/doido/bin/tri-engine "$@"
fi
