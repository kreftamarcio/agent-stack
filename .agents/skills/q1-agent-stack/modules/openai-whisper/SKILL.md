---
name: openai-whisper
description: Local speech-to-text with the Whisper CLI (no API key).
homepage: "https://openai.com/research/whisper"
metadata: {"clawdbot":{"emoji":"🎙️","requires":{"bins":["whisper"]},"install":[{"id":"brew","kind":"brew","formula":"openai-whisper","bins":["whisper"],"label":"Install OpenAI Whisper (brew)"}]}}
category: "Coding, DevOps & Infra"
---

## Quando Usar (Triggers de Ativação)
Ative esta habilidade quando houver:
- **Necessidade de local speech-to-text with the whisper cli (no api key)**
- **Tarefas relacionadas a openai whisper no ecossistema de agentes**
- **Aplicação prática de openai whisper sob arquitetura de ia**

# Whisper (CLI)

Use `whisper` to transcribe audio locally.

Quick start
- `whisper /path/audio.mp3 --model medium --output_format txt --output_dir .`
- `whisper /path/audio.m4a --task translate --output_format srt`

Notes
- Models download to `~/.cache/whisper` on first run.
- `--model` defaults to `turbo` on this install.
- Use smaller models for speed, larger for accuracy.
