---
name: smartrecruiters-analytics-reporting
description: >-
  Hiring funnel analytics, time-to-fill, cost-per-hire, quality-of-hire, and predictive analytics integrated with SmartRecruiters (enterprise).
  Used by **Visa**, **Bosch**, **LinkedIn**, **Skechers**, **IKEA**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - smartrecruiters
tags:
  - ats
  - smartrecruiters
  - analytics-reporting
  - recruiting
  - talent-acquisition
---

# SmartRecruiters: Analytics & Recruiting Metrics

> Hiring funnel analytics, time-to-fill, cost-per-hire, quality-of-hire, and predictive analytics

## Overview

This skill provides enterprise-grade analytics & recruiting metrics capabilities for **SmartRecruiters**, a enterprise-tier ATS platform used by **Visa**, **Bosch**, **LinkedIn**, **Skechers**, **IKEA**.

## Platform Features

- `marketplace-integrations`
- `smartassistant-ai`
- `crm-sourcing`
- `offer-approval`
- `analytics`

## API Reference

- Documentation: [SmartRecruiters API](https://developers.smartrecruiters.com/)

## When to Use

- Automating analytics & recruiting metrics workflows on SmartRecruiters
- Building custom integrations with the SmartRecruiters API
- Optimizing recruiter productivity for analytics reporting tasks
- Creating reporting dashboards for analytics & recruiting metrics metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than SmartRecruiters (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Time To Fill

Implement time to fill workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters time-to-fill integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Cost Per Hire

Implement cost per hire workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters cost-per-hire integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Quality Of Hire

Implement quality of hire workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters quality-of-hire integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Source Effectiveness

Implement source effectiveness workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters source-effectiveness integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Funnel Conversion

Implement funnel conversion workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters funnel-conversion integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Predictive Analytics

Implement predictive analytics workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters predictive-analytics integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Hiring Manager Satisfaction

Implement hiring manager satisfaction workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters hiring-manager-satisfaction integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruiter Productivity

Implement recruiter productivity workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters recruiter-productivity integration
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
