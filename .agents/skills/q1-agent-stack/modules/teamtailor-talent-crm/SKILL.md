---
name: teamtailor-talent-crm
description: >-
  Candidate engagement, nurture campaigns, talent pools, and relationship tracking integrated with Teamtailor (mid-market).
  Used by **Spotify**, **H&M**, **Volvo**, **Daniel Wellington**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - teamtailor
tags:
  - ats
  - teamtailor
  - talent-crm
  - recruiting
  - talent-acquisition
---

# Teamtailor: Talent CRM & Candidate Relationship Management

> Candidate engagement, nurture campaigns, talent pools, and relationship tracking

## Overview

This skill provides enterprise-grade talent crm & candidate relationship management capabilities for **Teamtailor**, a mid-market-tier ATS platform used by **Spotify**, **H&M**, **Volvo**, **Daniel Wellington**.

## Platform Features

- `employer-branding`
- `career-sites`
- `analytics`
- `connect-crm`
- `nurture-automation`

## API Reference

- Documentation: [Teamtailor API](https://docs.teamtailor.com/)

## When to Use

- Automating talent crm & candidate relationship management workflows on Teamtailor
- Building custom integrations with the Teamtailor API
- Optimizing recruiter productivity for talent crm tasks
- Creating reporting dashboards for talent crm & candidate relationship management metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Teamtailor (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Talent Pools

Implement talent pools workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor talent-pools integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Nurture Campaigns

Implement nurture campaigns workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor nurture-campaigns integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Drip Sequences

Implement drip sequences workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor drip-sequences integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Candidate Engagement Scoring

Implement candidate engagement scoring workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor candidate-engagement-scoring integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Silver Medalist Tracking

Implement silver medalist tracking workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor silver-medalist-tracking integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Alumni Networks

Implement alumni networks workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor alumni-networks integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Referral Programs

Implement referral programs workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor referral-programs integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Event Recruiting

Implement event recruiting workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor event-recruiting integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Teamtailor API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Teamtailor API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
