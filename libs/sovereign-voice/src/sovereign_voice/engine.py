from __future__ import annotations

import os
import subprocess
from pathlib import Path

import httpx
from dotenv import load_dotenv
from pydantic import BaseModel

load_dotenv()


class VoiceTranscriptionResult(BaseModel):
    text: str
    record_duration_s: float
    transcription_latency_ms: float
    total_latency_ms: float
    audio_source: str


class SovereignVoiceEngine:
    """Ultra-low latency audio capture and Whisper transcription via Groq LPU."""

    def __init__(self, groq_api_key: str | None = None):
        self.api_key = groq_api_key or os.getenv("GROQ_API_KEY")
        if not self.api_key:
            raise ValueError("GROQ_API_KEY is required for SovereignVoiceEngine")

    def transcribe_audio_file(self, audio_path: str | Path) -> str:
        url = "https://api.groq.com/openai/v1/audio/transcriptions"
        headers = {"Authorization": f"Bearer {self.api_key}"}

        with open(audio_path, "rb") as f:
            files = {"file": (Path(audio_path).name, f, "audio/wav")}
            data = {
                "model": "whisper-large-v3-turbo",
                "response_format": "json",
                "temperature": 0.0,
                "language": "pt",
            }
            with httpx.Client(timeout=15.0) as client:
                res = client.post(url, headers=headers, files=files, data=data)
                if res.status_code == 200:
                    return res.json().get("text", "").strip()
                raise RuntimeError(f"Groq Whisper Error {res.status_code}: {res.text}")

    def inject_text_active_window(self, text: str):
        """Injects text directly into active focused window via xdotool or ydotool."""
        if not text:
            return
        try:
            subprocess.run(
                ["xdotool", "type", "--clearmodifiers", "--delay", "5", text], check=True
            )
        except Exception:
            # Fallback for Wayland or clipboard
            try:
                subprocess.run(
                    ["xclip", "-selection", "clipboard"], input=text.encode("utf-8"), check=True
                )
                subprocess.run(["xdotool", "key", "ctrl+v"], check=True)
            except Exception:
                pass
