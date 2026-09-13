# Tavily MCP Server

Use Tavily for fast, high-accuracy web search, research, URL mapping, site crawling, and content extraction optimized for LLMs.

## Available Tools:
- `tavily_search`: Search the web for current information on any topic (facts, news, documentation).
- `tavily_extract`: Extract content from one or more URLs in markdown or text format.
- `tavily_crawl`: Crawl a website starting from a URL with depth/breadth configuration.
- `tavily_map`: Map a website's structure and retrieve all discovered URLs.
- `tavily_research`: Perform multi-angle comprehensive research on a complex question.

## Best Practices:
- Use `tavily_search` when you need fresh, accurate web facts and citations beyond model cutoff.
- Use `tavily_extract` when you already have specific URLs and need clean markdown.
- Combine with Firecrawl for failover and dual-source verification.
