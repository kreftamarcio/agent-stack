---
name: greenhouse-dei-recruiting
description: >-
  Bias-free hiring, diverse sourcing, inclusive job descriptions, and DEI analytics integrated with Greenhouse (enterprise).
  Used by **Airbnb**, **Cisco**, **HubSpot**, **Wayfair**, **Nubank**, **Stripe**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - greenhouse
tags:
  - ats
  - greenhouse
  - dei-recruiting
  - recruiting
  - talent-acquisition
---

# Greenhouse: Diversity, Equity & Inclusion Recruiting

> Bias-free hiring, diverse sourcing, inclusive job descriptions, and DEI analytics

## Overview

This skill provides enterprise-grade diversity, equity & inclusion recruiting capabilities for **Greenhouse**, a enterprise-tier ATS platform used by **Airbnb**, **Cisco**, **HubSpot**, **Wayfair**, **Nubank**, **Stripe**.

## Platform Features

- `structured-hiring`
- `scorecards`
- `interview-kits`
- `deia-reporting`
- `harvest-api`
- `job-board-api`

## API Reference

- Documentation: [Greenhouse API](https://developers.greenhouse.io/harvest.html)

## When to Use

- Automating diversity, equity & inclusion recruiting workflows on Greenhouse
- Building custom integrations with the Greenhouse API
- Optimizing recruiter productivity for dei recruiting tasks
- Creating reporting dashboards for diversity, equity & inclusion recruiting metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Greenhouse (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Bias Free Screening

Implement bias free screening workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse bias-free-screening integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Inclusive Job Descriptions

Implement inclusive job descriptions workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse inclusive-job-descriptions integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Diverse Sourcing Channels

Implement diverse sourcing channels workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse diverse-sourcing-channels integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Blind Resume Review

Implement blind resume review workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse blind-resume-review integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Dei Analytics

Implement dei analytics workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse dei-analytics integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Eeoc Reporting

Implement eeoc reporting workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse eeoc-reporting integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Accommodation Management

Implement accommodation management workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse accommodation-management integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Pay Equity Analysis

Implement pay equity analysis workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse pay-equity-analysis integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Greenhouse API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Greenhouse API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
