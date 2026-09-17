# Cloudflare MCP Server & Workers AI Best Practices

## Configuration
Configure the following environment variables in your local environment or secret manager:
- `CLOUDFLARE_ACCOUNT_ID`: Your Cloudflare Account ID
- `CLOUDFLARE_API_TOKEN`: Your Cloudflare API Token
- `R2_ACCESS_KEY_ID`: Your Cloudflare R2 / S3 Access Key ID
- `R2_SECRET_ACCESS_KEY`: Your Cloudflare R2 / S3 Secret Access Key

## Capabilities
- **Workers AI & LLMs:** `ai_inference`, `ai_text_generation`, `ai_embeddings`, `ai_list_models`.
- **Databases & Vector Storage:** `d1_query`, `d1_create_database`, `Vectorize`.
- **Serverless Compute:** `worker_deploy`, `worker_put`, `worker_list`.
- **KV & Storage:** `kv_get`, `kv_put`, `r2_list_buckets`, `r2_put_object`.
