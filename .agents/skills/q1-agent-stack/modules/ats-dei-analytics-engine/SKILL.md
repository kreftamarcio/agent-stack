---
name: ats-dei-analytics-engine
description: >-
  Comprehensive DEI analytics for recruiting pipelines with bias detection, diverse sourcing metrics, and EEOC/OFCCP reporting
domain: automation
license: MIT
tier: expert
category: dei-recruiting
platform: cross-platform
tags:
  - ats
  - dei-recruiting
  - cross-platform
  - recruiting
  - talent-acquisition
---

# DEI Analytics Engine for Recruiting

> Comprehensive DEI analytics for recruiting pipelines with bias detection, diverse sourcing metrics, and EEOC/OFCCP reporting

## Overview

Build a data-driven DEI recruiting program with bias detection and compliance automation.

## DEI Dashboard Metrics

```typescript
interface DEIMetrics {
  pipelineDiversity: {
    stage: string;
    totalCandidates: number;
    diverseRepresentation: Record<string, number>;
    dropOffRate: Record<string, number>;
  }[];
  sourcingChannels: {
    channel: string;
    diverseCandidateRate: number;
    conversionRate: number;
  }[];
  hiringOutcomes: {
    role: string;
    diverseHireRate: number;
    timeToFill: number;
    qualityScore: number;
  }[];
}
```

## Bias Detection

```python
# Screening bias detector
def detect_screening_bias(applications: list[dict]) -> dict:
    """Analyze screening outcomes for demographic disparities"""
    from scipy import stats
    
    groups = group_by_demographic(applications)
    results = {}
    
    for group_name, group_data in groups.items():
        advance_rate = sum(1 for a in group_data if a["advanced"]) / len(group_data)
        overall_rate = sum(1 for a in applications if a["advanced"]) / len(applications)
        
        # Four-fifths rule (EEOC)
        adverse_impact_ratio = advance_rate / overall_rate
        results[group_name] = {
            "advance_rate": advance_rate,
            "adverse_impact_ratio": adverse_impact_ratio,
            "flag": adverse_impact_ratio < 0.8,  # Four-fifths rule
        }
    
    return results
```

## Inclusive Job Description Analyzer

```bash
# Check job posting for gendered/biased language
npx @textio/inclusive-language-check --input job_posting.txt --output report.json
```

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
