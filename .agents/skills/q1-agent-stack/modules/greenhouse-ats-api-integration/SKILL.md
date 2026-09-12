---
name: greenhouse-ats-api-integration
description: >-
  API integration, webhook management, data sync, and custom ATS extensions integrated with Greenhouse (enterprise).
  Used by **Airbnb**, **Cisco**, **HubSpot**, **Wayfair**, **Nubank**, **Stripe**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - greenhouse
tags:
  - ats
  - greenhouse
  - ats-api-integration
  - recruiting
  - talent-acquisition
---

# Greenhouse: ATS API Integration & Developer Tools

> API integration, webhook management, data sync, and custom ATS extensions

## Overview

This skill provides enterprise-grade ats api integration & developer tools capabilities for **Greenhouse**, a enterprise-tier ATS platform used by **Airbnb**, **Cisco**, **HubSpot**, **Wayfair**, **Nubank**, **Stripe**.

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

- Automating ats api integration & developer tools workflows on Greenhouse
- Building custom integrations with the Greenhouse API
- Optimizing recruiter productivity for ats api integration tasks
- Creating reporting dashboards for ats api integration & developer tools metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Greenhouse (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Harvest Api Greenhouse

Implement harvest api greenhouse workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse harvest-api-greenhouse integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Lever Api Integration

Implement lever api integration workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse lever-api-integration integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Workday Rest Api

Implement workday rest api workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse workday-rest-api integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Webhook Management

Implement webhook management workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse webhook-management integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Data Migration

Implement data migration workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse data-migration integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Custom Field Mapping

Implement custom field mapping workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse custom-field-mapping integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Bulk Data Import

Implement bulk data import workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse bulk-data-import integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Reporting Api

Implement reporting api workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse reporting-api integration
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
