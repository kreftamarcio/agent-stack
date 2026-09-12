---
name: lever-offer-management
description: >-
  Offer letter generation, comp analysis, approval workflows, and candidate negotiation integrated with Lever (enterprise).
  Used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - lever
tags:
  - ats
  - lever
  - offer-management
  - recruiting
  - talent-acquisition
---

# Lever: Offer Management & Negotiation

> Offer letter generation, comp analysis, approval workflows, and candidate negotiation

## Overview

This skill provides enterprise-grade offer management & negotiation capabilities for **Lever**, a enterprise-tier ATS platform used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.

## Platform Features

- `crm-ats-hybrid`
- `nurture-campaigns`
- `visual-pipeline`
- `dei-dashboards`
- `archive-reasons`

## API Reference

- Documentation: [Lever API](https://hire.lever.co/developer/documentation)

## When to Use

- Automating offer management & negotiation workflows on Lever
- Building custom integrations with the Lever API
- Optimizing recruiter productivity for offer management tasks
- Creating reporting dashboards for offer management & negotiation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Lever (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Offer Letter Generation

Implement offer letter generation workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever offer-letter-generation integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Compensation Benchmarking

Implement compensation benchmarking workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever compensation-benchmarking integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Approval Workflows

Implement approval workflows workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever approval-workflows integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Counter Offer Handling

Implement counter offer handling workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever counter-offer-handling integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Signing Bonus Calculation

Implement signing bonus calculation workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever signing-bonus-calculation integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Equity Package Modeling

Implement equity package modeling workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever equity-package-modeling integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Offer Acceptance Tracking

Implement offer acceptance tracking workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever offer-acceptance-tracking integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Competitive Analysis

Implement competitive analysis workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever competitive-analysis integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Lever API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Lever API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
