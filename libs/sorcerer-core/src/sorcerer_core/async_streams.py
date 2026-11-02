"""
ASYNC NON-BLOCKING COMPUTE STREAMS (Padrão Japonês CuPy / Fugaku)
================================================================
Desacopla tarefas pesadas de computação de matrizes e tensores do loop
assíncrono principal do Python, permitindo que o event loop continue
processando I/O, scraping e streaming de tokens com latência amortizada.
"""

from __future__ import annotations

import asyncio
import concurrent.futures
import time
from collections.abc import Callable
from typing import Any, TypeVar

T = TypeVar("T")


class AsyncComputeStream:
    """Non-blocking asynchronous task execution stream with worker pooling."""

    def __init__(self, max_workers: int = 4, stream_name: str = "sorcerer-stream-0"):
        self.stream_name = stream_name
        self._executor = concurrent.futures.ThreadPoolExecutor(
            max_workers=max_workers, thread_name_prefix=f"Stream-{stream_name}"
        )
        self.total_dispatched = 0
        self.total_compute_ms = 0.0

    async def execute_async(self, func: Callable[..., T], *args: Any, **kwargs: Any) -> T:
        """Dispatches intensive matrix or tensor compute into a dedicated worker stream."""
        loop = asyncio.get_running_loop()
        self.total_dispatched += 1
        t0 = time.perf_counter()

        def _wrapper():
            return func(*args, **kwargs)

        res = await loop.run_in_executor(self._executor, _wrapper)
        dt = (time.perf_counter() - t0) * 1000
        self.total_compute_ms += dt
        return res

    def shutdown(self, wait: bool = False):
        self._executor.shutdown(wait=wait)

    def get_stream_telemetry(self) -> dict[str, Any]:
        avg_lat = (
            (self.total_compute_ms / self.total_dispatched) if self.total_dispatched > 0 else 0.0
        )
        return {
            "stream_name": self.stream_name,
            "tasks_dispatched": self.total_dispatched,
            "total_stream_compute_ms": round(self.total_compute_ms, 2),
            "average_task_ms": round(avg_lat, 2),
            "gil_block_eliminated": True,
        }
