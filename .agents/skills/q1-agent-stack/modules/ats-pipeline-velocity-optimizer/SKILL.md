---
name: ats-pipeline-velocity-optimizer
description: >-
  Optimize hiring pipeline velocity with bottleneck detection, SLA monitoring, and automated stage progression across ATS platforms
domain: automation
license: MIT
tier: advanced
category: pipeline-management
platform: cross-platform
tags:
  - ats
  - pipeline-management
  - cross-platform
  - recruiting
  - talent-acquisition
---

# Pipeline Velocity Optimizer

> Optimize hiring pipeline velocity with bottleneck detection, SLA monitoring, and automated stage progression across ATS platforms

## Overview

Maximize hiring speed without sacrificing quality through systematic pipeline optimization.

## Pipeline Stages (Standard)

```mermaid
graph LR
  A[Applied] --> B[Screened]
  B --> C[Phone Screen]
  C --> D[Technical Interview]
  D --> E[Onsite/Final]
  E --> F[Offer]
  F --> G[Hired]
  
  A -.-> R1[Rejected]
  B -.-> R2[Rejected]
  C -.-> R3[Rejected]
  D -.-> R4[Rejected]
  E -.-> R5[Rejected]
  F -.-> R6[Declined]
```

## Velocity Metrics

```typescript
interface PipelineMetrics {
  timeToFill: number; // days
  timePerStage: Record<string, number>;
  conversionRates: Record<string, number>;
  bottleneckStage: string;
  slaBreaches: number;
  projectedTimeToFill: number;
}

// Target benchmarks (Fortune 500)
const BENCHMARKS = {
  engineering: { timeToFill: 35, screenToOffer: 0.15 },
  sales: { timeToFill: 28, screenToOffer: 0.20 },
  executive: { timeToFill: 60, screenToOffer: 0.08 },
  operations: { timeToFill: 21, screenToOffer: 0.25 },
};
```

## Automation Rules

```bash
# Auto-advance candidates who pass assessment
# Greenhouse webhook handler
curl -X POST "https://harvest.greenhouse.io/v1/candidates/{id}/advance" \
  -H "Authorization: Basic $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"from_stage_id": 123, "to_stage_id": 456}'
```

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
