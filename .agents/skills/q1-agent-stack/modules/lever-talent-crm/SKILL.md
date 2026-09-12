---
name: lever-talent-crm
description: >-
  Candidate engagement, nurture campaigns, talent pools, and relationship tracking integrated with Lever (enterprise).
  Used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - lever
tags:
  - ats
  - lever
  - talent-crm
  - recruiting
  - talent-acquisition
---

# Lever: Talent CRM & Candidate Relationship Management

> Candidate engagement, nurture campaigns, talent pools, and relationship tracking

## Overview

This skill provides enterprise-grade talent crm & candidate relationship management capabilities for **Lever**, a enterprise-tier ATS platform used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.

## Platform Features

- `crm-ats-hybrid`
- `nurture-campaigns`
- `visual-pipeline`
- `dei-dashboards`
- `archive-reasons`

## API Reference

- Documentation: [Lever API](https://hire.lever.co/developer/documentation)

## When to Use

- Automating talent crm & candidate relationship management workflows on Lever
- Building custom integrations with the Lever API
- Optimizing recruiter productivity for talent crm tasks
- Creating reporting dashboards for talent crm & candidate relationship management metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Lever (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Talent Pools

Implement talent pools workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever talent-pools integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Nurture Campaigns

Implement nurture campaigns workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever nurture-campaigns integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Drip Sequences

Implement drip sequences workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever drip-sequences integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Candidate Engagement Scoring

Implement candidate engagement scoring workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever candidate-engagement-scoring integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Silver Medalist Tracking

Implement silver medalist tracking workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever silver-medalist-tracking integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Alumni Networks

Implement alumni networks workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever alumni-networks integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Referral Programs

Implement referral programs workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever referral-programs integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Event Recruiting

Implement event recruiting workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever event-recruiting integration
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
