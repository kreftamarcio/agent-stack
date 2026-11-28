# sovereign-voice

Captura audio no Linux e transcreve com Whisper large v3 turbo na Groq LPU, com injecao direta no campo em foco.

## API publica

```python
from sovereign_voice import SovereignVoiceEngine

engine = SovereignVoiceEngine()          # exige GROQ_API_KEY no ambiente
texto = engine.transcribe_audio_file("fala.wav")
engine.inject_text_active_window(texto)
```

- `SovereignVoiceEngine(groq_api_key=None)`: levanta `ValueError` na construcao se nao houver chave. Melhor falhar cedo do que falhar no meio da ditacao.
- `transcribe_audio_file(path)`: envia para `whisper-large-v3-turbo`, `language="pt"`, `temperature=0.0`, timeout de 15 s. Levanta `RuntimeError` com o corpo do erro quando o status nao e 200.
- `inject_text_active_window(texto)`: `xdotool` primeiro, depois `xclip` mais `ctrl+v`.
- `VoiceTranscriptionResult`: modelo Pydantic com `text`, `record_duration_s`, `transcription_latency_ms`, `total_latency_ms`, `audio_source`.

## Dependencias

`httpx`, `pydantic`, `python-dotenv`. Em Linux: `xdotool` e `xclip` no sistema.

## Testes

```bash
python -m unittest discover -s tests -v
```

A suite valida o contrato de API por AST. O caminho de audio nao tem teste: exige microfone, PipeWire e chave da Groq.

## Limites conhecidos

- **So Linux.** `xdotool` e `xclip` nao existem em Windows nem macOS; o fallback para Wayland usa X11 no fim das contas.
- `inject_text_active_window` engole a excecao com `pass` no ultimo fallback: se a injecao falhar, ninguem fica sabendo. Isso viola o crivo 3 do portao L9 e deveria virar log de erro.
- `VoiceTranscriptionResult` existe mas `transcribe_audio_file` devolve so `str`: o modelo nunca e usado.

## Status L9

Parseia, API declarada existe, sem segredo. O `pass` silencioso do fallback e divida tecnica registrada, nao aprovada.
