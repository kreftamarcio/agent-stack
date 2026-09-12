---
name: ats-offer-management-workflow
description: >-
  End-to-end offer management with compensation benchmarking, approval chains, counter-offer handling, and equity modeling
domain: automation
license: MIT
tier: advanced
category: offer-management
platform: cross-platform
tags:
  - ats
  - offer-management
  - cross-platform
  - recruiting
  - talent-acquisition
---

# Offer Management & Compensation Workflow

> End-to-end offer management with compensation benchmarking, approval chains, counter-offer handling, and equity modeling

## Overview

Streamline offer creation, approval, and negotiation with data-driven compensation workflows.

## Offer Workflow

```mermaid
graph TD
  A[Hiring Decision] --> B[Comp Analysis]
  B --> C[Generate Offer]
  C --> D{Approval Chain}
  D -->|Approved| E[Send Offer]
  D -->|Rejected| F[Revise Terms]
  F --> C
  E --> G{Candidate Response}
  G -->|Accepted| H[Onboarding]
  G -->|Counter| I[Negotiation]
  G -->|Declined| J[Post-Mortem]
  I --> C
```

## Compensation Modeling

```typescript
interface CompPackage {
  baseSalary: number;
  bonus: { target: number; maxPayout: number };
  equity: {
    type: "RSU" | "ISO" | "NSO" | "phantom";
    shares: number;
    vestingSchedule: string; // "4y/1y-cliff"
    currentStrikePrice: number;
    projectedValue: number;
  };
  signingBonus: number;
  relocation: number;
  benefits: string[];
  totalCompensation: number;
}

function benchmarkOffer(
  role: string,
  level: string,
  location: string,
  package_: CompPackage,
): { percentile: number; competitive: boolean; adjustments: string[] } {
  // levels.fyi / Glassdoor / Radford data
  const marketData = getMarketData(role, level, location);
  const percentile = calculatePercentile(package_.totalCompensation, marketData);
  return {
    percentile,
    competitive: percentile >= 50,
    adjustments: percentile < 50 ? suggestAdjustments(package_, marketData) : [],
  };
}
```

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
