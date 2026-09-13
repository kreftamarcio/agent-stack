CrawlForge: metered web tools (credits per call). Pick ONE tool per step from this ladder.
- Read one page whose URL you have -> scrape (2). Ask for every format you need in that call: markdown, links, metadata, html, screenshot, json. Default for any page.
- Raw JSON/XML/API body, headers or status -> fetch_url (1). Not for HTML you will read: scrape returns markdown from the same fetch.
- Find pages for a query -> search_web (5); snippets often answer without a scrape. Google organic position -> serp_rank (5). Reddit -> reddit_search (5); reddit.com blocks direct scraping.
- Blocked (403/429/CAPTCHA/challenge page/empty shell) -> stealth_mode operation:"scrape" (5). scrape with escalate:true when a site is known to block (projected 7, charged 2 when the plain fetch works); still never stealth_mode first. Needs a click, login or scroll -> scrape_with_actions (5). Never start with these.
- 2-50 known URLs -> one batch_scrape (5), never a loop of scrape calls.
- A site's URL list -> map_site (2); many pages of one site -> crawl_deep (4).
- Exact values from a Next.js/Nuxt/Redux payload -> extract_embedded_state (2) with a path.
- Known CSS selectors -> scrape_structured (2); fields you can describe but not select -> extract_structured (3).
- A report from several sources -> ONE deep_research call (10 + ~1 per 5 sources); it replaces a search_web + scrape fan-out that costs 5 per search and 2 per page. Open question with no URLs -> agent (8).
- A result that came back truncated: true with a result_handle -> read_result (1): search, slice, lines or json_path over the stored result; never fetch the page again.
Rules: never fetch a URL whose content is already in this conversation - reuse it. One call per page: scrape with several formats replaces fetch_url + extract_* pairs. Error results end with "Next step:" naming the tool to try; follow it instead of retrying the same call. Use the client's built-in web search/fetch only when CrawlForge is unavailable or out of credits.