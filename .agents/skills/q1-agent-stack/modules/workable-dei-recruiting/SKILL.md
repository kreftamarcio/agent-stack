---
name: workable-dei-recruiting
description: >-
  Bias-free hiring, diverse sourcing, inclusive job descriptions, and DEI analytics integrated with Workable (mid-market).
  Used by **Ryanair**, **Bose**, **Sephora**, **Moodys**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - workable
tags:
  - ats
  - workable
  - dei-recruiting
  - recruiting
  - talent-acquisition
---

# Workable: Diversity, Equity & Inclusion Recruiting

> Bias-free hiring, diverse sourcing, inclusive job descriptions, and DEI analytics

## Overview

This skill provides enterprise-grade diversity, equity & inclusion recruiting capabilities for **Workable**, a mid-market-tier ATS platform used by **Ryanair**, **Bose**, **Sephora**, **Moodys**.

## Platform Features

- `ai-recruiter`
- `people-search`
- `video-interviews`
- `referrals`
- `texting`

## API Reference

- Documentation: [Workable API](https://workable.readme.io/reference)

## When to Use

- Automating diversity, equity & inclusion recruiting workflows on Workable
- Building custom integrations with the Workable API
- Optimizing recruiter productivity for dei recruiting tasks
- Creating reporting dashboards for diversity, equity & inclusion recruiting metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Workable (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Bias Free Screening

Implement bias free screening workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable bias-free-screening integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Inclusive Job Descriptions

Implement inclusive job descriptions workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable inclusive-job-descriptions integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Diverse Sourcing Channels

Implement diverse sourcing channels workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable diverse-sourcing-channels integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Blind Resume Review

Implement blind resume review workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable blind-resume-review integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Dei Analytics

Implement dei analytics workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable dei-analytics integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Eeoc Reporting

Implement eeoc reporting workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable eeoc-reporting integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Accommodation Management

Implement accommodation management workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable accommodation-management integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Pay Equity Analysis

Implement pay equity analysis workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable pay-equity-analysis integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Workable API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Workable API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
