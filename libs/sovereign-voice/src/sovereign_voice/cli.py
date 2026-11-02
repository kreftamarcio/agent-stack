from __future__ import annotations

from pathlib import Path

import typer
from rich.console import Console

from .engine import SovereignVoiceEngine

app = typer.Typer(help="Sovereign Voice: PipeWire + Groq LPU Voice Assistant")
console = Console()


@app.command()
def transcribe(
    file_path: Path = typer.Argument(..., help="Path to WAV audio file"),
    inject: bool = typer.Option(
        False, "--inject", "-i", help="Inject transcribed text into active window"
    ),
):
    """Transcribe audio file using Groq LPU Whisper Large v3 Turbo in ~200ms."""
    engine = SovereignVoiceEngine()
    console.print(f"[bold cyan]Transcribing audio:[/bold cyan] {file_path}")
    text = engine.transcribe_audio_file(file_path)
    console.print(f"[bold green]Result:[/bold green] {text}")

    if inject:
        engine.inject_text_active_window(text)
        console.print("[bold yellow]Injected text into active window.[/bold yellow]")


if __name__ == "__main__":
    app()
