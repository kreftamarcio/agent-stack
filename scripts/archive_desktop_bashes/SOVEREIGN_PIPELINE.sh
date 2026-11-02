#!/usr/bin/env bash
# Atalho Executável da Área de Trabalho para o Pipeline Soberano PhD V5.0
if [ ! -t 0 ] && [ ! -t 1 ] && [ -n "$DISPLAY" ]; then
    exec xfce4-terminal --title="🏛️ PIPELINE SOBERANO V5.0 (LATAM REFERENCE)" --geometry=120x40 --hold -e "/home/doido/bin/tri-engine --pipeline"
else
    exec /home/doido/bin/tri-engine --pipeline
fi
