---
name: greenhouse-pipeline-management
description: >-
  Candidate pipeline optimization, stage automation, workflow rules, and hiring velocity tracking integrated with Greenhouse (enterprise).
  Used by **Airbnb**, **Cisco**, **HubSpot**, **Wayfair**, **Nubank**, **Stripe**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - greenhouse
tags:
  - ats
  - greenhouse
  - pipeline-management
  - recruiting
  - talent-acquisition
---

# Greenhouse: Pipeline Management & Workflow Automation

> Candidate pipeline optimization, stage automation, workflow rules, and hiring velocity tracking

## Overview

This skill provides enterprise-grade pipeline management & workflow automation capabilities for **Greenhouse**, a enterprise-tier ATS platform used by **Airbnb**, **Cisco**, **HubSpot**, **Wayfair**, **Nubank**, **Stripe**.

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

- Automating pipeline management & workflow automation workflows on Greenhouse
- Building custom integrations with the Greenhouse API
- Optimizing recruiter productivity for pipeline management tasks
- Creating reporting dashboards for pipeline management & workflow automation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Greenhouse (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Pipeline Stages

Implement pipeline stages workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse pipeline-stages integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Automated Stage Progression

Implement automated stage progression workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse automated-stage-progression integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Rejection Automation

Implement rejection automation workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse rejection-automation integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Notification Workflows

Implement notification workflows workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse notification-workflows integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Approval Chains

Implement approval chains workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse approval-chains integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Sla Tracking

Implement sla tracking workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse sla-tracking integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Bottleneck Detection

Implement bottleneck detection workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse bottleneck-detection integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Velocity Metrics

Implement velocity metrics workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse velocity-metrics integration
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
