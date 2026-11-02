from __future__ import annotations

import duckdb
import polars as pl
from loguru import logger


class DuckDBAnalyticsTool:
    """Ultra-fast in-memory SQL analytics over Polars DataFrames, CSVs, Parquet and JSON files."""

    @staticmethod
    def query(sql: str, params: list | dict | tuple | None = None) -> str:
        try:
            logger.debug(f"[DuckDBTool] Executing SQL: {sql} with params: {params}")
            rel = duckdb.sql(sql, params=params) if params is not None else duckdb.sql(sql)
            if rel is None:
                return "Empty query relation"
            return str(rel.pl())
        except Exception as e:
            logger.error(f"[DuckDBTool] Query failed: {e}")
            return f"DuckDB SQL Error: {str(e)}"

    @staticmethod
    def query_polars(sql: str, **tables: pl.DataFrame) -> pl.DataFrame:
        """Query directly against Polars DataFrames in memory with zero serialization overhead."""
        for name, df in tables.items():
            locals()[name] = df
        rel = duckdb.query(sql)
        if rel is None:
            return pl.DataFrame()
        return rel.pl()


class StealthScrapeTool:
    """Tool for scraping clean markdown without Cloudflare bot triggers."""

    @staticmethod
    def scrape(url: str) -> str:
        from extreme_stealth_crawl import StealthCrawler

        crawler = StealthCrawler()
        page = crawler.fetch(url)
        return page.markdown
