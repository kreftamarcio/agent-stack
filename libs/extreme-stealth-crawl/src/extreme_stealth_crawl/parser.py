from __future__ import annotations

import time

from selectolax.lexbor import LexborHTMLParser


class FastHTMLDoc:
    """Zero-copy HTML parser powered by C Lexbor engine."""

    def __init__(self, html: str):
        t0 = time.perf_counter()
        self._parser = LexborHTMLParser(html)
        self.init_time_ms = (time.perf_counter() - t0) * 1000

    def css(self, selector: str) -> list[str]:
        """Extract text nodes matching CSS selector."""
        nodes = self._parser.css(selector)
        return [node.text(strip=True) for node in nodes]

    def css_first(self, selector: str) -> str | None:
        node = self._parser.css_first(selector)
        return node.text(strip=True) if node else None

    def attributes(self, selector: str, attribute_name: str) -> list[str]:
        """Extract attribute values from matching elements."""
        nodes = self._parser.css(selector)
        res: list[str] = []
        for node in nodes:
            attr = node.attributes.get(attribute_name)
            if attr is not None:
                res.append(attr)
        return res

    def links(self) -> list[str]:
        """Extract all valid hyperlinks."""
        return self.attributes("a", "href")
