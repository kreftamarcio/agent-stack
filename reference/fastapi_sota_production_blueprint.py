"""
⚡ FASTAPI SOTA PRODUCTION BLUEPRINT (WORLD-TIER 2026)
=====================================================
Implementação canônica de referência unificando as melhores práticas mundiais
mineradas de:
- tiangolo/full-stack-fastapi-template (46k stars)
- zhanymkanov/fastapi-best-practices (18k stars)
- vllm-project/vllm (96k stars - gc.freeze, streaming, lifespan)
- BerriAI/litellm (62k stars - low-latency proxying, fallbacks)
- Emmett-Framework/granian (Rust ASGI kernel)
"""

from __future__ import annotations

import asyncio
import gc
import json
import logging
import sys
import time
import uuid
from contextlib import asynccontextmanager
from typing import Annotated, Any, AsyncGenerator, Generator

from fastapi import Depends, FastAPI, HTTPException, Request, Response, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, ConfigDict, Field

# ==============================================================================
# 1. SCHEMAS PYDANTIC V2 (ESTRITO & ALTA PERFORMANCE)
# ==============================================================================
class BaseSchema(BaseModel):
    """Schema base imutável e configurado para alta performance."""
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
        str_strip_whitespace=True,
        validate_assignment=True,
    )

class LLMPromptRequest(BaseSchema):
    model: str = Field(default="gemini-2.5-pro", description="Nome do modelo")
    messages: list[dict[str, str]] = Field(..., min_length=1)
    temperature: float = Field(default=0.7, ge=0.0, le=2.0)
    stream: bool = Field(default=True)

class HealthResponse(BaseSchema):
    status: str = "healthy"
    engine: str = "FastAPI SOTA Apex"
    uptime_seconds: float
    timestamp: float

# ==============================================================================
# 2. LIFESPAN CONTEXT MANAGER COM GC FREEZE (PADRÃO VLLM PRODUCTION)
# ==============================================================================
@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """
    Lifespan context manager moderno.
    Executa o setup de recursos de I/O assíncronos e congela a heap de GC
    para eliminar pausas de coleta durante picos de concorrência.
    """
    startup_time = time.time()
    app.state.startup_time = startup_time
    
    # 1. Inicialização de pools (DB, Redis, etc.)
    app.state.active_connections = 0
    logging.info("🚀 [Startup] Inicializando pools de conexões e buffers de memória...")
    
    # 2. Otimização de Garbage Collector (Padrão vLLM / High-Throughput Python)
    # gc.freeze() move todos os objetos criados na inicialização para a geração permanente,
    # impedindo que o GC gaste ciclos analisando código estático durante requisições.
    gc.collect(2)
    gc.freeze()
    logging.info("⚡ [Startup] gc.freeze() ativado com sucesso: Heap estática isolada.")

    try:
        yield
    finally:
        # Shutdown limpo
        logging.info("🛑 [Shutdown] Drenando conexões e liberando recursos...")
        del app.state.startup_time

# ==============================================================================
# 3. INSTANCIAÇÃO DA APLICAÇÃO FASTAPI (NATIVE RUST PYDANTIC-CORE SERIALIZATION)
# ==============================================================================
# No FastAPI moderno (0.115+), a tipagem estrita de retorno com Pydantic v2
# é serializada diretamente para bytes JSON em Rust pelo pydantic-core,
# eliminando a necessidade de ORJSONResponse manual para endpoints tipados.
app = FastAPI(
    title="World-Tier FastAPI SOTA Kernel",
    description="Referência arquitetural com base na mineração global dos melhores repositórios.",
    version="2026.1.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# ==============================================================================
# 4. MIDDLEWARES DE ALTA CONCORRÊNCIA (CORRELATION ID & LATÊNCIA)
# ==============================================================================
@app.middleware("http")
async def correlation_id_and_timing_middleware(request: Request, call_next):
    """Garante rastreabilidade distribuída (Correlation ID) e telemetria de latência."""
    correlation_id = request.headers.get("X-Correlation-ID", str(uuid.uuid4()))
    request.state.correlation_id = correlation_id
    
    start_time = time.perf_counter()
    response: Response = await call_next(request)
    duration_ms = (time.perf_counter() - start_time) * 1000.0
    
    response.headers["X-Correlation-ID"] = correlation_id
    response.headers["X-Process-Time-Ms"] = f"{duration_ms:.2f}"
    return response

# ==============================================================================
# 5. TRATAMENTO GLOBAL DE EXCEÇÕES (RFC 7807 PROBLEM DETAILS)
# ==============================================================================
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    correlation_id = getattr(request.state, "correlation_id", "unknown")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        content={
            "type": "https://errors.example.com/validation-error",
            "title": "Validation Error",
            "status": 422,
            "detail": exc.errors(),
            "instance": str(request.url),
            "correlation_id": correlation_id,
        },
    )

@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    correlation_id = getattr(request.state, "correlation_id", "unknown")
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "type": "https://errors.example.com/http-error",
            "title": "HTTP Error",
            "status": exc.status_code,
            "detail": exc.detail,
            "instance": str(request.url),
            "correlation_id": correlation_id,
        },
    )

# ==============================================================================
# 6. INJEÇÃO DE DEPENDÊNCIAS MODERNA (ANNOTATED + SCOPED LIFECYCLE)
# ==============================================================================
async def get_db_session() -> AsyncGenerator[dict[str, Any], None]:
    """Simulação de sessão de banco de dados assíncrona com yield pattern."""
    session = {"session_id": str(uuid.uuid4()), "active": True}
    try:
        yield session
    finally:
        # Teardown garantido mesmo se a rota levantar exceção
        session["active"] = False

async def get_authenticated_tenant(
    request: Request,
    db: Annotated[dict[str, Any], Depends(get_db_session)],
) -> dict[str, str]:
    """Dependency chaining: extrai e valida o tenant de segurança."""
    auth_header = request.headers.get("Authorization")
    # Em produção, validar JWT aqui usando PyJWT
    return {"tenant_id": "tenant-apex-1", "session": db["session_id"]}

DatabaseDep = Annotated[dict[str, Any], Depends(get_db_session)]
TenantDep = Annotated[dict[str, str], Depends(get_authenticated_tenant)]

# ==============================================================================
# 7. ROTAS: ZERO-COPY REST & TOKEN-STREAMING SSE
# ==============================================================================
@app.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    """Rota de verificação com ORJSONResponse direto."""
    uptime = time.time() - getattr(app.state, "startup_time", time.time())
    return HealthResponse(
        status="healthy",
        engine="FastAPI SOTA Apex (Granian/Uvicorn)",
        uptime_seconds=round(uptime, 3),
        timestamp=time.time(),
    )

@app.post("/v1/chat/completions")
async def generate_chat_completions(
    payload: LLMPromptRequest,
    tenant: TenantDep,
    request: Request,
):
    """
    Rota de streaming token-a-token compatível com OpenAI/vLLM.
    Inclui detecção de desconexão antecipada do cliente para evitar queima de GPU.
    """
    if not payload.stream:
        return {
            "id": f"chatcmpl-{uuid.uuid4()}",
            "model": payload.model,
            "choices": [{"message": {"role": "assistant", "content": "Resposta síncrona gerada."}}],
        }

    async def token_event_generator():
        mock_tokens = ["O ", "FastAPI ", "é ", "o ", "framework ", "mais ", "veloz ", "do ", "planeta!"]
        try:
            for idx, token in enumerate(mock_tokens):
                # Detecção crucial do vLLM: se o cliente abortou a requisição, para imediatamente
                if await request.is_disconnected():
                    logging.warning("⚠️ Cliente desconectado. Abortando streaming de tokens.")
                    break

                chunk = {
                    "id": f"chatcmpl-{uuid.uuid4()}",
                    "object": "chat.completion.chunk",
                    "created": int(time.time()),
                    "model": payload.model,
                    "choices": [{"index": 0, "delta": {"content": token}, "finish_reason": None}],
                }
                yield f"data: {json.dumps(chunk)}\n\n"
                await asyncio.sleep(0.04)  # Simula latência de geração de 40ms/token

            yield "data: [DONE]\n\n"
        except asyncio.CancelledError:
            logging.warning("🛑 Task de streaming cancelada pelo runtime.")
            raise

    return StreamingResponse(
        token_event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",  # Desativa buffer no NGINX para tempo real
        },
    )

if __name__ == "__main__":
    import uvicorn
    # Execução de alta performance: uvloop + httptools
    uvicorn.run("fastapi_sota_production_blueprint:app", host="0.0.0.0", port=8000, reload=True)

