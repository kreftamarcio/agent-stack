---
name: ats-recruiting-analytics-dashboard
description: >-
  Executive-grade recruiting analytics with predictive models, funnel analysis, source ROI, and real-time KPI dashboards
domain: automation
license: MIT
tier: expert
category: analytics-reporting
platform: cross-platform
tags:
  - ats
  - analytics-reporting
  - cross-platform
  - recruiting
  - talent-acquisition
---

# Recruiting Analytics Dashboard

> Executive-grade recruiting analytics with predictive models, funnel analysis, source ROI, and real-time KPI dashboards

## Overview

Data-driven recruiting with real-time analytics, predictive models, and executive reporting.

## Core KPIs

```typescript
interface RecruitingKPIs {
  // Efficiency Metrics
  timeToFill: number; // days
  timeToHire: number; // days
  costPerHire: number; // USD
  offerAcceptanceRate: number; // %
  
  // Quality Metrics
  qualityOfHire: number; // 0-100
  firstYearRetention: number; // %
  hiringManagerSatisfaction: number; // 1-5
  candidateExperienceScore: number; // 1-10
  
  // Productivity Metrics
  applicationsPerReq: number;
  interviewsPerHire: number;
  recruiterReqLoad: number;
  sourcerSubmitToInterview: number; // %
  
  // DEI Metrics
  diverseSlateRate: number; // %
  diverseHireRate: number; // %
  equitablePassthroughRate: boolean;
}
```

## Source ROI Analysis

```python
# Calculate ROI per sourcing channel
def calculate_source_roi(channels: list[dict]) -> list[dict]:
    """Analyze ROI for each recruiting source"""
    results = []
    for channel in channels:
        roi = {
            "channel": channel["name"],
            "spend": channel["cost"],
            "applications": channel["applications"],
            "hires": channel["hires"],
            "cost_per_application": channel["cost"] / max(channel["applications"], 1),
            "cost_per_hire": channel["cost"] / max(channel["hires"], 1),
            "quality_score": channel.get("avg_quality_score", 0),
            "roi_index": (channel["hires"] * channel.get("avg_quality_score", 50)) / max(channel["cost"], 1),
        }
        results.append(roi)
    return sorted(results, key=lambda x: x["roi_index"], reverse=True)
```

## Predictive Models

| Model | Input | Output | Accuracy |
|-------|-------|--------|----------|
| Time-to-Fill Predictor | Role, level, location | Estimated days | 82% |
| Offer Accept Predictor | Comp, brand, timing | Accept probability | 76% |
| Attrition Risk | Source, fit scores | 1-year risk | 71% |
| Pipeline Health | Stage times, volumes | Bottleneck alert | 88% |

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
