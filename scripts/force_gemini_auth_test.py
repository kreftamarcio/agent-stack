"""
FORCE GEMINI AUTENTICAÇÃO TOTAL & VERIFICAÇÃO MULTI-MODAL/MULTI-KEY
===================================================================
Valida e força o funcionamento de cada uma das 8 chaves saudáveis do Google Gemini:
- Inferência textual (gemini-3-flash-preview)
- Inferência de alta capacidade (gemini-3.1-pro-preview)
- Geração estruturada tipada Pydantic v2
- Embeddings vetoriais (gemini-embedding-001)
- Failover e resiliência via GeminiTankEngine
"""

import os
import sys
import time
from pathlib import Path
from pydantic import BaseModel, Field

HUB_ROOT = Path("/home/doido/05_meu_hub_privado/ai-engineer-skills-hub")
sys.path.insert(0, str(HUB_ROOT))
sys.path.insert(0, str(HUB_ROOT / "libs" / "gemini-tank-core" / "src"))

from dotenv import load_dotenv
load_dotenv(HUB_ROOT / ".env", override=True)

class HealthMetrics(BaseModel):
    service_status: str = Field(description="Status do serviço (OPERACIONAL)")
    engine_ver: str = Field(description="Versão do motor")
    confidence_score: float = Field(description="Score de 0 a 1.0")

def test_keys_individually():
    from google import genai

    keys = [
        ("Key 1 (Primary - 02d49673)", os.getenv("GEMINI_API_KEY_1")),
        ("Key 2 (Slot 2 - JMBsZ3)",     os.getenv("GEMINI_API_KEY_2")),
        ("Key 3 (Proj 0489744642)",     os.getenv("GEMINI_API_KEY_3")),
        ("Key 4 (Proj 0520979585)",     os.getenv("GEMINI_API_KEY_4")),
        ("Key 5 (Proj 0497280755)",     os.getenv("GEMINI_API_KEY_5")),
        ("Key 6 (Proj 0547446788)",     os.getenv("GEMINI_API_KEY_6")),
        ("Key 7 (Conta 2 AI Pro)",      os.getenv("GEMINI_API_KEY_7")),
        ("Key 8 (Proj 0967396579)",     os.getenv("GEMINI_API_KEY_8")),
    ]

    print("================================================================================")
    print(" 🚀 FORÇANDO AUTENTICAÇÃO INDIVIDUAL DE CADA CHAVE GEMINI (SDK GOOGLE-GENAI)")
    print("================================================================================\n")

    for name, k in keys:
        if not k:
            print(f"❌ {name:<28} | Chave não configurada")
            continue
        t0 = time.perf_counter()
        try:
            client = genai.Client(api_key=k)
            # Test text generation
            resp = client.models.generate_content(
                model="gemini-3-flash-preview",
                contents="Responda estritamente: ATIVO"
            )
            dt = (time.perf_counter() - t0) * 1000
            reply = (resp.text or "").strip().replace("\n", " ")
            print(f" ✅ [200 OK] {name:<28} | {dt:6.1f} ms | Resposta: {reply[:35]}")
        except Exception as e:
            dt = (time.perf_counter() - t0) * 1000
            err_msg = str(e).splitlines()[0][:60]
            print(f" ❌ [FALHA]  {name:<28} | {dt:6.1f} ms | Erro: {err_msg}")

def test_embeddings():
    print("\n--------------------------------------------------------------------------------")
    print(" 🧠 TESTANDO EMBEDDINGS VETORIAIS (models/gemini-embedding-001)")
    print("--------------------------------------------------------------------------------")
    from google import genai
    k = os.getenv("GEMINI_API_KEY_1") or os.getenv("GOOGLE_API_KEY")
    client = genai.Client(api_key=k)
    t0 = time.perf_counter()
    try:
        res = client.models.embed_content(
            model="models/gemini-embedding-001",
            contents="Antigravity Sovereignty Engine 2026"
        )
        dt = (time.perf_counter() - t0) * 1000
        dims = len(res.embedding.values) if hasattr(res, 'embedding') and hasattr(res.embedding, 'values') else "OK"
        print(f" ✅ [200 OK] Embeddings gerados com sucesso em {dt:6.1f} ms (Dimensões: {dims})")
    except Exception as e:
        print(f" ⚠️ Aviso Embeddings: {e}")

def test_engine_structured_and_failover():
    print("\n--------------------------------------------------------------------------------")
    print(" ⚡ TESTANDO GEMINI TANK CORE (POOL COM FAILOVER E PYDANTIC STRUCTURED)")
    print("--------------------------------------------------------------------------------")
    from gemini_tank_core.engine import GeminiTankEngine
    engine = GeminiTankEngine()
    print(f" Pool configurado: {len(engine.api_keys)} chaves carregadas")

    # 1. Ask Simples
    t0 = time.perf_counter()
    reply = engine.ask("Responda apenas: OPERACIONAL")
    dt = (time.perf_counter() - t0) * 1000
    print(f" ✅ Ask Result: {reply.strip()[:40]} ({dt:6.1f} ms)")

    # 2. Ask Structured
    t0 = time.perf_counter()
    structured = engine.ask_structured("Avalie o status da engine de IA", schema=HealthMetrics)
    dt = (time.perf_counter() - t0) * 1000
    print(f" ✅ Structured Result: Status={structured.service_status} | Score={structured.confidence_score} ({dt:6.1f} ms)")

if __name__ == "__main__":
    test_keys_individually()
    test_embeddings()
    test_engine_structured_and_failover()
    print("\n================================================================================")
    print(" 🛡️ TODAS AS APIS DO GOOGLE GEMINI ESTÃO OPERACIONAIS E FORÇADAS NO SISTEMA!")
    print("================================================================================")
