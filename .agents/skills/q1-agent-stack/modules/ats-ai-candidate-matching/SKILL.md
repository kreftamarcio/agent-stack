---
name: ats-ai-candidate-matching
description: >-
  Machine learning-powered candidate-job matching using NLP embeddings, skills graphs, and predictive scoring models
domain: automation
license: MIT
tier: expert
category: ai-recruiting
platform: cross-platform
tags:
  - ats
  - ai-recruiting
  - cross-platform
  - recruiting
  - talent-acquisition
---

# AI Candidate Matching Engine

> Machine learning-powered candidate-job matching using NLP embeddings, skills graphs, and predictive scoring models

## Overview

Build an intelligent candidate matching system using modern ML/NLP techniques.

## Architecture

```mermaid
graph TD
  A[Job Description] --> B[NLP Embedding]
  C[Candidate Profile] --> D[NLP Embedding]
  B --> E[Similarity Engine]
  D --> E
  E --> F[Skill Graph Matching]
  F --> G[Experience Weighting]
  G --> H[Culture Fit Score]
  H --> I[Final Match Score]
  I --> J[Ranked Candidates]
```

## Implementation

```python
# AI-powered candidate matching
from sentence_transformers import SentenceTransformer
import numpy as np

model = SentenceTransformer("all-MiniLM-L6-v2")

def match_candidates(job_desc: str, candidates: list[dict]) -> list[dict]:
    """Score candidates against job description using embeddings"""
    job_embedding = model.encode(job_desc)
    
    scored = []
    for candidate in candidates:
        profile_text = f"{candidate['title']} {candidate['skills']} {candidate['experience']}"
        candidate_embedding = model.encode(profile_text)
        
        similarity = np.dot(job_embedding, candidate_embedding) / (
            np.linalg.norm(job_embedding) * np.linalg.norm(candidate_embedding)
        )
        
        scored.append({
            **candidate,
            "match_score": float(similarity),
            "match_percentile": calculate_percentile(similarity),
        })
    
    return sorted(scored, key=lambda x: x["match_score"], reverse=True)
```

## Skills Graph

```typescript
// Skills adjacency for intelligent matching
const SKILLS_GRAPH: Record<string, string[]> = {
  "python": ["django", "flask", "fastapi", "pandas", "numpy"],
  "javascript": ["typescript", "react", "node.js", "vue.js", "angular"],
  "machine-learning": ["deep-learning", "nlp", "computer-vision", "pytorch", "tensorflow"],
  "devops": ["kubernetes", "docker", "terraform", "aws", "ci-cd"],
  "data-engineering": ["spark", "airflow", "kafka", "bigquery", "dbt"],
};
```

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
