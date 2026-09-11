"""
Exemplo Upstash Vector (Python) — secrets via ENV, nunca hardcode.

  set UPSTASH_VECTOR_REST_URL=https://xxxx.upstash.io
  set UPSTASH_VECTOR_REST_TOKEN=***
  pip install upstash-vector
  python scripts/upstash_vector_example.py
"""

import os
from upstash_vector import Index, Vector

url = os.environ["UPSTASH_VECTOR_REST_URL"]
token = os.environ["UPSTASH_VECTOR_REST_TOKEN"]

index = Index(url=url, token=token)

index.upsert(
    vectors=[
        Vector(
            id="tacoclip:example-id-0",
            data="Enter data as string — lead CMO SaaS marketing imprensa",
            metadata={
                "type": "lead",
                "namespace": "tacoclip",
                "metadata_field": "metadata_value",
            },
        )
    ]
)

result = index.query(
    data="Enter data as string",
    top_k=1,
    include_vectors=True,
    include_metadata=True,
)

print(result)
