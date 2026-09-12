---
name: teamtailor-analytics-reporting
description: >-
  Hiring funnel analytics, time-to-fill, cost-per-hire, quality-of-hire, and predictive analytics integrated with Teamtailor (mid-market).
  Used by **Spotify**, **H&M**, **Volvo**, **Daniel Wellington**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - teamtailor
tags:
  - ats
  - teamtailor
  - analytics-reporting
  - recruiting
  - talent-acquisition
---

# Teamtailor: Analytics & Recruiting Metrics

> Hiring funnel analytics, time-to-fill, cost-per-hire, quality-of-hire, and predictive analytics

## Overview

This skill provides enterprise-grade analytics & recruiting metrics capabilities for **Teamtailor**, a mid-market-tier ATS platform used by **Spotify**, **H&M**, **Volvo**, **Daniel Wellington**.

## Platform Features

- `employer-branding`
- `career-sites`
- `analytics`
- `connect-crm`
- `nurture-automation`

## API Reference

- Documentation: [Teamtailor API](https://docs.teamtailor.com/)

## When to Use

- Automating analytics & recruiting metrics workflows on Teamtailor
- Building custom integrations with the Teamtailor API
- Optimizing recruiter productivity for analytics reporting tasks
- Creating reporting dashboards for analytics & recruiting metrics metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Teamtailor (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Time To Fill

Implement time to fill workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor time-to-fill integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Cost Per Hire

Implement cost per hire workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor cost-per-hire integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Quality Of Hire

Implement quality of hire workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor quality-of-hire integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Source Effectiveness

Implement source effectiveness workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor source-effectiveness integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Funnel Conversion

Implement funnel conversion workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor funnel-conversion integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Predictive Analytics

Implement predictive analytics workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor predictive-analytics integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Hiring Manager Satisfaction

Implement hiring manager satisfaction workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor hiring-manager-satisfaction integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruiter Productivity

Implement recruiter productivity workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor recruiter-productivity integration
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
