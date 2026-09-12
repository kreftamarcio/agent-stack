---
name: personio-analytics-reporting
description: >-
  Hiring funnel analytics, time-to-fill, cost-per-hire, quality-of-hire, and predictive analytics integrated with Personio (mid-market).
  Used by **N26**, **Pleo**, **Sennheiser**, **Delivery Hero**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - personio
tags:
  - ats
  - personio
  - analytics-reporting
  - recruiting
  - talent-acquisition
---

# Personio: Analytics & Recruiting Metrics

> Hiring funnel analytics, time-to-fill, cost-per-hire, quality-of-hire, and predictive analytics

## Overview

This skill provides enterprise-grade analytics & recruiting metrics capabilities for **Personio**, a mid-market-tier ATS platform used by **N26**, **Pleo**, **Sennheiser**, **Delivery Hero**.

## Platform Features

- `eu-gdpr-first`
- `all-in-one-hr`
- `recruiting-workflows`
- `absence-management`
- `payroll`

## API Reference

- Documentation: [Personio API](https://developer.personio.de/reference)

## When to Use

- Automating analytics & recruiting metrics workflows on Personio
- Building custom integrations with the Personio API
- Optimizing recruiter productivity for analytics reporting tasks
- Creating reporting dashboards for analytics & recruiting metrics metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Personio (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Time To Fill

Implement time to fill workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio time-to-fill integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Cost Per Hire

Implement cost per hire workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio cost-per-hire integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Quality Of Hire

Implement quality of hire workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio quality-of-hire integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Source Effectiveness

Implement source effectiveness workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio source-effectiveness integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Funnel Conversion

Implement funnel conversion workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio funnel-conversion integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Predictive Analytics

Implement predictive analytics workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio predictive-analytics integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Hiring Manager Satisfaction

Implement hiring manager satisfaction workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio hiring-manager-satisfaction integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruiter Productivity

Implement recruiter productivity workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio recruiter-productivity integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Personio API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Personio API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
