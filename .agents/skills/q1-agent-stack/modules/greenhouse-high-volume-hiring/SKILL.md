---
name: greenhouse-high-volume-hiring
description: >-
  Mass hiring automation, campus recruiting events, seasonal workforce, and RPO management integrated with Greenhouse (enterprise).
  Used by **Airbnb**, **Cisco**, **HubSpot**, **Wayfair**, **Nubank**, **Stripe**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - greenhouse
tags:
  - ats
  - greenhouse
  - high-volume-hiring
  - recruiting
  - talent-acquisition
---

# Greenhouse: High-Volume & Campus Recruiting

> Mass hiring automation, campus recruiting events, seasonal workforce, and RPO management

## Overview

This skill provides enterprise-grade high-volume & campus recruiting capabilities for **Greenhouse**, a enterprise-tier ATS platform used by **Airbnb**, **Cisco**, **HubSpot**, **Wayfair**, **Nubank**, **Stripe**.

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

- Automating high-volume & campus recruiting workflows on Greenhouse
- Building custom integrations with the Greenhouse API
- Optimizing recruiter productivity for high volume hiring tasks
- Creating reporting dashboards for high-volume & campus recruiting metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Greenhouse (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Mass Hiring Automation

Implement mass hiring automation workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse mass-hiring-automation integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Campus Event Management

Implement campus event management workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse campus-event-management integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Career Fair Logistics

Implement career fair logistics workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse career-fair-logistics integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Seasonal Workforce

Implement seasonal workforce workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse seasonal-workforce integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Rpo Management

Implement rpo management workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse rpo-management integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Contractor Management

Implement contractor management workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse contractor-management integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Temp To Perm Tracking

Implement temp to perm tracking workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse temp-to-perm-tracking integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Bulk Communication

Implement bulk communication workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse bulk-communication integration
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
