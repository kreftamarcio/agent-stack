---
name: bullhorn-pipeline-management
description: >-
  Candidate pipeline optimization, stage automation, workflow rules, and hiring velocity tracking integrated with Bullhorn (enterprise).
  Used by **Randstad**, **Adecco**, **ManpowerGroup**, **Robert Half**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - bullhorn
tags:
  - ats
  - bullhorn
  - pipeline-management
  - recruiting
  - talent-acquisition
---

# Bullhorn: Pipeline Management & Workflow Automation

> Candidate pipeline optimization, stage automation, workflow rules, and hiring velocity tracking

## Overview

This skill provides enterprise-grade pipeline management & workflow automation capabilities for **Bullhorn**, a enterprise-tier ATS platform used by **Randstad**, **Adecco**, **ManpowerGroup**, **Robert Half**.

## Platform Features

- `staffing-crm`
- `vms-integration`
- `credential-management`
- `shift-scheduling`
- `automation`

## API Reference

- Documentation: [Bullhorn API](https://bullhorn.github.io/rest-api-docs/)

## When to Use

- Automating pipeline management & workflow automation workflows on Bullhorn
- Building custom integrations with the Bullhorn API
- Optimizing recruiter productivity for pipeline management tasks
- Creating reporting dashboards for pipeline management & workflow automation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Bullhorn (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Pipeline Stages

Implement pipeline stages workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn pipeline-stages integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Automated Stage Progression

Implement automated stage progression workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn automated-stage-progression integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Rejection Automation

Implement rejection automation workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn rejection-automation integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Notification Workflows

Implement notification workflows workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn notification-workflows integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Approval Chains

Implement approval chains workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn approval-chains integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Sla Tracking

Implement sla tracking workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn sla-tracking integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Bottleneck Detection

Implement bottleneck detection workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn bottleneck-detection integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Velocity Metrics

Implement velocity metrics workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn velocity-metrics integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Bullhorn API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Bullhorn API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
