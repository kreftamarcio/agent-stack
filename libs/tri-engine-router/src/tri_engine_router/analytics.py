from __future__ import annotations

from datetime import UTC, datetime

import duckdb
import polars as pl
from loguru import logger


class RouterTelemetryRecorder:
    """Records LLM routing metrics, latencies, and token economics into an embedded DuckDB database."""

    def __init__(self, db_path: str | None = None):
        self.db_path = (
            db_path
            or "/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/router_telemetry.duckdb"
        )
        self._init_db()

    def _init_db(self):
        try:
            with duckdb.connect(self.db_path) as con:
                con.execute("""
                    CREATE TABLE IF NOT EXISTS llm_requests (
                        id VARCHAR,
                        timestamp TIMESTAMP,
                        provider VARCHAR,
                        model VARCHAR,
                        prompt_tokens INTEGER,
                        completion_tokens INTEGER,
                        latency_ms DOUBLE,
                        status VARCHAR
                    )
                """)
        except Exception as e:
            logger.error(f"[TelemetryRecorder] Failed to initialize DB: {e}")

    def record_call(
        self,
        call_id: str,
        provider: str,
        model: str,
        prompt_tokens: int,
        completion_tokens: int,
        latency_ms: float,
        status: str = "SUCCESS",
    ):
        try:
            with duckdb.connect(self.db_path) as con:
                con.execute(
                    "INSERT INTO llm_requests VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    [
                        call_id,
                        datetime.now(UTC),
                        provider,
                        model,
                        prompt_tokens,
                        completion_tokens,
                        latency_ms,
                        status,
                    ],
                )
        except Exception as e:
            logger.warning(f"[TelemetryRecorder] Failed to record call: {e}")

    def get_summary_polars(self) -> pl.DataFrame:
        with duckdb.connect(self.db_path) as con:
            return con.sql("""
                SELECT 
                    provider, 
                    model, 
                    COUNT(*) as total_calls, 
                    ROUND(AVG(latency_ms), 2) as avg_latency_ms,
                    SUM(prompt_tokens) as total_prompt_tokens,
                    SUM(completion_tokens) as total_completion_tokens
                FROM llm_requests
                GROUP BY provider, model
                ORDER BY avg_latency_ms ASC
            """).pl()
