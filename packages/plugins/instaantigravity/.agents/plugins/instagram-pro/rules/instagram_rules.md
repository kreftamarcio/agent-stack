# Instagram Professional Automation Rules for Antigravity

When interacting with Instagram via the `instagram-pro` MCP server tools, adhere strictly to these rules:

1. **Meta Compliance & Ethics**:
   - Never attempt scraping or unofficial endpoint access. Always use the registered MCP tools.
   - Respect user privacy and Meta Platform terms at all times.

2. **Publishing Constraints**:
   - Captions must not exceed 2,200 characters.
   - Limit hashtags to a maximum of 30 per post (5-10 is optimal for algorithmic reach).
   - Carousels require between 2 and 10 items (images/videos).
   - Check `get_content_publishing_limit` before scheduling large batches (100 posts/24h limit).

3. **Rate Limits & Health Monitoring**:
   - Always call `get_rate_limit_status` if executing sequential batch operations to ensure call_count or cpu_time remains below 80%.

4. **Moderation Standards**:
   - When executing `bulk_hide_comments`, inform the user about the exact keywords targeted and report the summary of hidden items.
