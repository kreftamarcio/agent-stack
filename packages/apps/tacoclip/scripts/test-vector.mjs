/**
 * Teste rápido Node — lê .env.local manualmente se dotenv não existir.
 * node --env-file=.env.local scripts/test-vector.mjs
 */
import { Index } from "@upstash/vector"

const url = process.env.UPSTASH_VECTOR_REST_URL
const token = process.env.UPSTASH_VECTOR_REST_TOKEN

if (!url || !token) {
  console.error("Missing UPSTASH_VECTOR_REST_URL / UPSTASH_VECTOR_REST_TOKEN")
  process.exit(1)
}

const index = new Index({ url, token })

await index.upsert([
  {
    id: "tacoclip:test-node",
    data: "TACOCLIP lead test CMO SaaS assessoria imprensa",
    metadata: { type: "lead", namespace: "tacoclip" },
  },
])

const hits = await index.query({
  data: "CMO SaaS marketing imprensa",
  topK: 3,
  includeMetadata: true,
})

console.log(
  "OK",
  hits.map((h) => ({ id: h.id, score: h.score, meta: h.metadata })),
)
