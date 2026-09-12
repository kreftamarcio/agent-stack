---
name: smartrecruiters-dei-recruiting
description: >-
  Bias-free hiring, diverse sourcing, inclusive job descriptions, and DEI analytics integrated with SmartRecruiters (enterprise).
  Used by **Visa**, **Bosch**, **LinkedIn**, **Skechers**, **IKEA**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - smartrecruiters
tags:
  - ats
  - smartrecruiters
  - dei-recruiting
  - recruiting
  - talent-acquisition
---

# SmartRecruiters: Diversity, Equity & Inclusion Recruiting

> Bias-free hiring, diverse sourcing, inclusive job descriptions, and DEI analytics

## Overview

This skill provides enterprise-grade diversity, equity & inclusion recruiting capabilities for **SmartRecruiters**, a enterprise-tier ATS platform used by **Visa**, **Bosch**, **LinkedIn**, **Skechers**, **IKEA**.

## Platform Features

- `marketplace-integrations`
- `smartassistant-ai`
- `crm-sourcing`
- `offer-approval`
- `analytics`

## API Reference

- Documentation: [SmartRecruiters API](https://developers.smartrecruiters.com/)

## When to Use

- Automating diversity, equity & inclusion recruiting workflows on SmartRecruiters
- Building custom integrations with the SmartRecruiters API
- Optimizing recruiter productivity for dei recruiting tasks
- Creating reporting dashboards for diversity, equity & inclusion recruiting metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than SmartRecruiters (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Bias Free Screening

Implement bias free screening workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters bias-free-screening integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Inclusive Job Descriptions

Implement inclusive job descriptions workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters inclusive-job-descriptions integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Diverse Sourcing Channels

Implement diverse sourcing channels workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters diverse-sourcing-channels integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Blind Resume Review

Implement blind resume review workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters blind-resume-review integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Dei Analytics

Implement dei analytics workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters dei-analytics integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Eeoc Reporting

Implement eeoc reporting workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters eeoc-reporting integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Accommodation Management

Implement accommodation management workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters accommodation-management integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Pay Equity Analysis

Implement pay equity analysis workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters pay-equity-analysis integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per SmartRecruiters API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid SmartRecruiters API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
