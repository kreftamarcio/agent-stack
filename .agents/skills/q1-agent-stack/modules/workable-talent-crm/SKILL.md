---
name: workable-talent-crm
description: >-
  Candidate engagement, nurture campaigns, talent pools, and relationship tracking integrated with Workable (mid-market).
  Used by **Ryanair**, **Bose**, **Sephora**, **Moodys**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - workable
tags:
  - ats
  - workable
  - talent-crm
  - recruiting
  - talent-acquisition
---

# Workable: Talent CRM & Candidate Relationship Management

> Candidate engagement, nurture campaigns, talent pools, and relationship tracking

## Overview

This skill provides enterprise-grade talent crm & candidate relationship management capabilities for **Workable**, a mid-market-tier ATS platform used by **Ryanair**, **Bose**, **Sephora**, **Moodys**.

## Platform Features

- `ai-recruiter`
- `people-search`
- `video-interviews`
- `referrals`
- `texting`

## API Reference

- Documentation: [Workable API](https://workable.readme.io/reference)

## When to Use

- Automating talent crm & candidate relationship management workflows on Workable
- Building custom integrations with the Workable API
- Optimizing recruiter productivity for talent crm tasks
- Creating reporting dashboards for talent crm & candidate relationship management metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Workable (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Talent Pools

Implement talent pools workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable talent-pools integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Nurture Campaigns

Implement nurture campaigns workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable nurture-campaigns integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Drip Sequences

Implement drip sequences workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable drip-sequences integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Candidate Engagement Scoring

Implement candidate engagement scoring workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable candidate-engagement-scoring integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Silver Medalist Tracking

Implement silver medalist tracking workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable silver-medalist-tracking integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Alumni Networks

Implement alumni networks workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable alumni-networks integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Referral Programs

Implement referral programs workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable referral-programs integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Event Recruiting

Implement event recruiting workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable event-recruiting integration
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
