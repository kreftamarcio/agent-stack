# Firecrawl MCP Server

Use Firecrawl for fast, structured, clean web scraping, site crawling, URL mapping, and deep web/code/literature research.

## Capabilities:
- `firecrawl_scrape`: Retrieve clean markdown, HTML, metadata or structured JSON extraction from a single web page.
- `firecrawl_crawl`: Recursively crawl multiple pages under a URL prefix with depth and limit controls.
- `firecrawl_map`: Fast enumeration of all URLs/sitemaps on a website without downloading page bodies.
- `firecrawl_search`: Web search with markdown extraction, query categories (research, developer, news, etc.).
- `firecrawl_developer_search`: Search code repositories, documentation, GitHub issues, pull requests, and dev forums.
- `firecrawl_research_*`: Search and extract scientific papers, literature, citations, and full-text preprints.
- `firecrawl_agent`: Deep autonomous web research agent synthesizing multi-source data.
- `firecrawl_interact`: Interactive browser sessions (clicking, typing, scrolling) on dynamic web apps.
- `firecrawl_monitor_*`: Web page change monitoring and scheduled diff tracking.

## Best Practices:
- Always use `firecrawl_scrape` with `onlyMainContent: true` (default) when extracting article text or documentation.
- For finding pages on a domain before scraping, prefer `firecrawl_map`.
- For finding relevant code snippets, APIs, or bug reports, use `firecrawl_developer_search`.
