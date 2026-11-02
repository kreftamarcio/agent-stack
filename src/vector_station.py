#!/usr/bin/env python3
"""
⚡ Sovereign Vector Station (Estação Vetorial Soberana)
High-performance local vector search and embedding storage powered by Qdrant Embedded.
Stores and indexes:
- Scraped Jobs (JSearch / LinkedIn / ATS)
- Prompt Architecture & Context Engineering patterns
- Code artifacts and system telemetry
Zero external daemons required. Operates directly on disk.
"""

import os
import sys
import json
import math
import hashlib
import argparse
from typing import List, Dict, Any, Optional

from qdrant_client import QdrantClient
from qdrant_client.models import VectorParams, Distance, PointStruct

VECTOR_DIM = 128
STORAGE_PATH = "/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/data/qdrant_storage"
COLLECTION_NAME = "sovereign_ai_knowledge"

def compute_dense_vector(text: str, dim: int = VECTOR_DIM) -> List[float]:
    """
    Computes a deterministic, normalized dense semantic feature vector
    from text tokens and n-grams without heavy external GPU/model dependencies.
    """
    tokens = text.lower().split()
    if not tokens:
        return [0.0] * dim

    vec = [0.0] * dim
    for i, token in enumerate(tokens):
        # Unigram hash
        h1 = int(hashlib.md5(token.encode('utf-8')).hexdigest(), 16) % dim
        vec[h1] += 1.0 / (1.0 + 0.1 * i)
        
        # Bigram context
        if i > 0:
            bigram = f"{tokens[i-1]}_{token}"
            h2 = int(hashlib.sha256(bigram.encode('utf-8')).hexdigest(), 16) % dim
            vec[h2] += 1.5

    # L2 Normalization for Cosine Distance
    norm = math.sqrt(sum(x * x for x in vec))
    if norm > 0:
        vec = [x / norm for x in vec]
    return vec

class VectorStation:
    def __init__(self, storage_path: str = STORAGE_PATH):
        os.makedirs(storage_path, exist_ok=True)
        self.client = QdrantClient(path=storage_path)
        self._init_collection()

    def _init_collection(self):
        if not self.client.collection_exists(COLLECTION_NAME):
            self.client.create_collection(
                collection_name=COLLECTION_NAME,
                vectors_config=VectorParams(size=VECTOR_DIM, distance=Distance.COSINE)
            )

    def insert(self, doc_id: str, text: str, payload: Dict[str, Any]):
        vec = compute_dense_vector(text)
        # Deterministic numeric point ID from hash
        point_id = int(hashlib.md5(doc_id.encode('utf-8')).hexdigest()[:15], 16)
        payload["doc_id"] = doc_id
        payload["indexed_text_preview"] = text[:300]
        
        self.client.upsert(
            collection_name=COLLECTION_NAME,
            points=[PointStruct(id=point_id, vector=vec, payload=payload)]
        )

    def search(self, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        vec = compute_dense_vector(query)
        res = self.client.query_points(
            collection_name=COLLECTION_NAME,
            query=vec,
            limit=limit
        )
        results = []
        for p in res.points:
            results.append({
                "score": round(float(p.score), 4) if hasattr(p, "score") and p.score is not None else 1.0,
                "payload": p.payload
            })
        return results

    def count(self) -> int:
        info = self.client.get_collection(COLLECTION_NAME)
        return info.points_count or 0

def main():
    parser = argparse.ArgumentParser(description="⚡ Sovereign Vector Station CLI")
    subparsers = parser.add_subparsers(dest="command")

    # Search
    search_parser = subparsers.add_parser("search", help="Semantic similarity search")
    search_parser.add_argument("query", type=str, help="Search query")
    search_parser.add_argument("--limit", type=int, default=5, help="Number of results")

    # Ingest
    ingest_parser = subparsers.add_parser("ingest", help="Ingest a text item")
    ingest_parser.add_argument("--id", type=str, required=True, help="Unique document ID")
    ingest_parser.add_argument("--text", type=str, required=True, help="Text to vectorize")
    ingest_parser.add_argument("--payload", type=str, default="{}", help="JSON payload")

    # Ingest JSearch Jobs from file or stdin
    subparsers.add_parser("stats", help="Get Vector Station statistics")

    args = parser.parse_args()
    station = VectorStation()

    if args.command == "search":
        results = station.search(args.query, limit=args.limit)
        print(f"\n🔍 Vector Search: '{args.query}' ({len(results)} matches)\n" + "="*60)
        for i, r in enumerate(results):
            score = r["score"]
            payload = r["payload"]
            title = payload.get("title") or payload.get("job_title") or payload.get("doc_id")
            print(f"[{i+1}] Score: {score} | {title}")
            for k, v in payload.items():
                if k not in ["title", "job_title", "doc_id", "indexed_text_preview"]:
                    print(f"    {k}: {v}")
            print(f"    Preview: {payload.get('indexed_text_preview', '')[:140]}...\n")

    elif args.command == "ingest":
        payload = json.loads(args.payload)
        station.insert(args.id, args.text, payload)
        print(f"✅ Ingested document: {args.id}")

    elif args.command == "stats":
        total = station.count()
        print(f"\n⚡ Sovereign Vector Station (Qdrant Embedded)")
        print(f"    Storage Path: {STORAGE_PATH}")
        print(f"    Collection:   {COLLECTION_NAME}")
        print(f"    Dimensions:   {VECTOR_DIM} (Cosine Distance)")
        print(f"    Total Points: {total}\n")
    else:
        parser.print_help()

if __name__ == "__main__":
    main()
