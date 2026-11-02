"""
⚡ ClickUp Brain OpenAI-Compatible Proxy (Sovereign Python Hub)
Bridges Continue.dev, Antigravity, and OpenAI-compatible clients to ClickUp Brain AI
via the internal ClickUp ASK_AI channel (2kzn1z2c-2378) using authenticated MCP/REST API.
"""

import asyncio
import json
import logging
import time
import uuid
from typing import Any, AsyncGenerator, Dict, List, Optional

import httpx
import uvicorn
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, Field

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("clickup_brain_proxy")

# Configuration constants
CLICKUP_API_KEY = os.getenv("CLICKUP_API_KEY", "")
WORKSPACE_ID = "90182843468"
ASK_AI_CHANNEL_ID = "2kzn1z2c-2378"
CLICKUP_MCP_URL = "https://mcp.clickup.com/mcp"
CLICKUP_BRAIN_BOT_ID = "-4"

HEADERS = {
    "Authorization": f"Bearer {CLICKUP_API_KEY}",
    "x-workspace-id": WORKSPACE_ID,
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream",
}

app = FastAPI(
    title="ClickUp Brain Sovereign Proxy",
    description="OpenAI-compatible endpoint bridging ClickUp Brain AI to Continue.dev and Antigravity",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatCompletionRequest(BaseModel):
    model: str = "clickup-brain-opus"
    messages: List[ChatMessage]
    temperature: Optional[float] = 0.2
    max_tokens: Optional[int] = 4096
    stream: Optional[bool] = False


class ModelCard(BaseModel):
    id: str
    object: str = "model"
    created: int = Field(default_factory=lambda: int(time.time()))
    owned_by: str = "clickup-brain"


async def mcp_call(client: httpx.AsyncClient, tool: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
    payload = {
        "jsonrpc": "2.0",
        "id": int(time.time() * 1000) % 1000000,
        "method": "tools/call",
        "params": {"name": tool, "arguments": arguments},
    }
    response = await client.post(CLICKUP_MCP_URL, headers=HEADERS, json=payload, timeout=30.0)
    response.raise_for_status()
    data = response.json()
    return data.get("result", {}).get("structuredContent", {})


def format_messages_for_clickup(messages: List[ChatMessage], model: str) -> str:
    system_prompts = []
    conversation = []

    m_lower = model.lower()
    if "opus" in m_lower:
        system_prompts.append("Atue estritamente no modo Claude 3 Opus: Raciocínio cognitivo profundo em primeiros princípios, arquitetura formal de sistemas, verificação matemática e zero-drift.")
    elif "sonnet" in m_lower:
        system_prompts.append("Atue estritamente no modo Claude 3.5 Sonnet: Engenheiro de Software SOTA Staff-level, geração de código de alta densidade, tipagem estrita e refatoração precisa.")
    elif "haiku" in m_lower:
        system_prompts.append("Atue estritamente no modo Claude 3.5 Haiku: Respostas ultrarrápidas de latência sub-segundo, concisas, focadas em micro-ajustes e sem preâmbulos.")
    elif "gpt-4o-mini" in m_lower or "mini" in m_lower:
        system_prompts.append("Atue estritamente no modo GPT-4o Mini: Alta agilidade, síntese rápida de dados e código direto ao ponto.")
    elif "gpt-4-turbo" in m_lower or "turbo" in m_lower:
        system_prompts.append("Atue estritamente no modo GPT-4 Turbo: Raciocínio lógico estruturado, síntese enciclopédica e validação algorítmica rigorosa.")
    elif "gpt" in m_lower or "4o" in m_lower:
        system_prompts.append("Atue estritamente no modo GPT-4o Enterprise: Alta densidade analítica, lógica computacional rigorosa, código limpo de produção e conformidade técnica.")
    elif "gemini-1-5-pro" in m_lower or "gemini-pro" in m_lower:
        system_prompts.append("Atue estritamente no modo Google Gemini 1.5 Pro: Janela de contexto massiva de 2M tokens, síntese multimodal profunda e raciocínio sistêmico.")
    elif "gemini-1-5-flash" in m_lower or "gemini-flash" in m_lower:
        system_prompts.append("Atue estritamente no modo Google Gemini 1.5 Flash: Execução veloz, streaming de baixa latência e síntese ágil.")
    elif "gemini-3" in m_lower or "gemini-2" in m_lower or "gemini" in m_lower:
        system_prompts.append("Atue estritamente no modo Google Gemini 3 Flash Preview: Arquitetura DeepMind em TPU v5e, ultra-velocidade e raciocínio de alta precisão.")
    elif "coder" in m_lower:
        system_prompts.append("Atue como Staff Coder & Systems Architect: TDD, padrões limpos de produção (Python 3.12+, FastAPI, Rust), concorrência assíncrona e segurança OWASP.")
    elif "workspace" in m_lower:
        system_prompts.append("Atue como Inteligência Corporativa do Workspace: Analise tarefas, documentos, discussões e contexto empresarial do ClickUp.")
    else:
        system_prompts.append("Atue no modo Brain AI SOTA: Inteligência universal de engenharia de software e raciocínio avançado.")

    for msg in messages:
        if msg.role == "system":
            system_prompts.append(msg.content)
        elif msg.role == "user":
            conversation.append(f"Usuário: {msg.content}")
        elif msg.role == "assistant":
            conversation.append(f"Assistente: {msg.content}")

    prompt_parts = []
    if system_prompts:
        prompt_parts.append("[Instruções do Sistema]:\n" + "\n".join(system_prompts))
    if conversation:
        prompt_parts.append("\n".join(conversation))

    return "\n\n".join(prompt_parts)


async def query_clickup_brain(prompt: str) -> str:
    async with httpx.AsyncClient() as client:
        # Step 1: Send message to ASK_AI channel
        send_res = await mcp_call(
            client,
            "clickup_send_chat_message",
            {
                "channel_id": ASK_AI_CHANNEL_ID,
                "content": prompt,
                "workspace_id": WORKSPACE_ID,
            },
        )

        message_id = send_res.get("message_id")
        if not message_id:
            raise HTTPException(status_code=502, detail=f"Failed to post to ClickUp Brain: {send_res}")

        logger.info(f"Posted message {message_id} to ClickUp ASK_AI channel. Awaiting reply...")

        # Step 2: Poll for replies from bot -4 (ClickUp Brain)
        start_time = time.time()
        timeout = 45.0  # 45 seconds max wait
        poll_interval = 1.5

        while time.time() - start_time < timeout:
            await asyncio.sleep(poll_interval)
            try:
                replies_res = await mcp_call(
                    client,
                    "clickup_get_chat_message_replies",
                    {"message_id": message_id, "workspace_id": WORKSPACE_ID},
                )
                replies = replies_res.get("replies", [])
                for reply in replies:
                    if str(reply.get("user_id")) == CLICKUP_BRAIN_BOT_ID:
                        content = reply.get("content", "")
                        logger.info(f"Received ClickUp Brain reply ({len(content)} chars)")
                        return content
            except Exception as e:
                logger.warning(f"Error checking replies: {e}")

        raise HTTPException(status_code=504, detail="ClickUp Brain response timed out after 45s")


@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "service": "ClickUp Brain OpenAI Proxy",
        "channel": ASK_AI_CHANNEL_ID,
        "workspace": WORKSPACE_ID,
    }


@app.get("/v1/models")
async def list_models():
    models = [
        # Claude Suite (Brain AI)
        ModelCard(id="clickup-brain-opus"),
        ModelCard(id="clickup-brain-sonnet"),
        ModelCard(id="clickup-brain-haiku"),
        # GPT Suite (Brain AI)
        ModelCard(id="clickup-brain-gpt-4o"),
        ModelCard(id="clickup-brain-gpt-4o-mini"),
        ModelCard(id="clickup-brain-gpt-4-turbo"),
        # Gemini Suite (Brain AI)
        ModelCard(id="clickup-brain-gemini-1-5-pro"),
        ModelCard(id="clickup-brain-gemini-1-5-flash"),
        ModelCard(id="clickup-brain-gemini-3-flash"),
        # Specialized Brain Engines
        ModelCard(id="clickup-brain-coder"),
        ModelCard(id="clickup-brain-workspace"),
        ModelCard(id="clickup-brain-sota"),
    ]
    return {"object": "list", "data": [m.model_dump() for m in models]}


async def stream_completion(response_text: str, model: str, completion_id: str) -> AsyncGenerator[str, None]:
    created = int(time.time())

    # Split response into natural chunks (lines or word blocks)
    words = response_text.split(" ")
    chunk_size = 3

    for i in range(0, len(words), chunk_size):
        chunk_content = " ".join(words[i : i + chunk_size])
        if i + chunk_size < len(words):
            chunk_content += " "

        chunk_data = {
            "id": completion_id,
            "object": "chat.completion.chunk",
            "created": created,
            "model": model,
            "choices": [
                {
                    "index": 0,
                    "delta": {"content": chunk_content},
                    "finish_reason": None,
                }
            ],
        }
        yield f"data: {json.dumps(chunk_data)}\n\n"
        await asyncio.sleep(0.02)  # High-speed streaming simulation

    # Final finishing chunk
    final_data = {
        "id": completion_id,
        "object": "chat.completion.chunk",
        "created": created,
        "model": model,
        "choices": [
            {
                "index": 0,
                "delta": {},
                "finish_reason": "stop",
            }
        ],
    }
    yield f"data: {json.dumps(final_data)}\n\n"
    yield "data: [DONE]\n\n"


@app.post("/v1/chat/completions")
async def chat_completions(req: ChatCompletionRequest, request: Request):
    completion_id = f"chatcmpl-{uuid.uuid4().hex[:12]}"
    prompt = format_messages_for_clickup(req.messages, req.model)

    logger.info(f"Received completion request for model '{req.model}' (stream={req.stream})")
    response_content = await query_clickup_brain(prompt)

    if req.stream:
        return StreamingResponse(
            stream_completion(response_content, req.model, completion_id),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no",
            },
        )

    return JSONResponse(
        content={
            "id": completion_id,
            "object": "chat.completion",
            "created": int(time.time()),
            "model": req.model,
            "choices": [
                {
                    "index": 0,
                    "message": {"role": "assistant", "content": response_content},
                    "finish_reason": "stop",
                }
            ],
            "usage": {
                "prompt_tokens": len(prompt.split()),
                "completion_tokens": len(response_content.split()),
                "total_tokens": len(prompt.split()) + len(response_content.split()),
            },
        }
    )


def run_server(host: str = "127.0.0.1", port: int = 8123):
    logger.info(f"Starting ClickUp Brain Proxy on http://{host}:{port}")
    uvicorn.run(app, host=host, port=port, log_level="info")


if __name__ == "__main__":
    run_server()

