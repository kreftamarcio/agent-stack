---
name: jobvite-analytics-reporting
description: >-
  Hiring funnel analytics, time-to-fill, cost-per-hire, quality-of-hire, and predictive analytics integrated with Jobvite (Employ) (enterprise).
  Used by **Logitech**, **Premise Health**, **Shutterfly**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - jobvite
tags:
  - ats
  - jobvite
  - analytics-reporting
  - recruiting
  - talent-acquisition
---

# Jobvite (Employ): Analytics & Recruiting Metrics

> Hiring funnel analytics, time-to-fill, cost-per-hire, quality-of-hire, and predictive analytics

## Overview

This skill provides enterprise-grade analytics & recruiting metrics capabilities for **Jobvite (Employ)**, a enterprise-tier ATS platform used by **Logitech**, **Premise Health**, **Shutterfly**.

## Platform Features

- `intelligent-messaging`
- `branded-career-sites`
- `internal-mobility`
- `employee-referrals`
- `dei-analytics`

## API Reference

- Documentation: [Jobvite (Employ) API](https://api.jobvite.com/)

## When to Use

- Automating analytics & recruiting metrics workflows on Jobvite (Employ)
- Building custom integrations with the Jobvite (Employ) API
- Optimizing recruiter productivity for analytics reporting tasks
- Creating reporting dashboards for analytics & recruiting metrics metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Jobvite (Employ) (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Time To Fill

Implement time to fill workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) time-to-fill integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Cost Per Hire

Implement cost per hire workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) cost-per-hire integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Quality Of Hire

Implement quality of hire workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) quality-of-hire integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Source Effectiveness

Implement source effectiveness workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) source-effectiveness integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Funnel Conversion

Implement funnel conversion workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) funnel-conversion integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Predictive Analytics

Implement predictive analytics workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) predictive-analytics integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Hiring Manager Satisfaction

Implement hiring manager satisfaction workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) hiring-manager-satisfaction integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruiter Productivity

Implement recruiter productivity workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) recruiter-productivity integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Jobvite (Employ) API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Jobvite (Employ) API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
