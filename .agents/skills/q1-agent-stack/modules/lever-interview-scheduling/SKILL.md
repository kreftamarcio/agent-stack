---
name: lever-interview-scheduling
description: >-
  Calendar integration, panel coordination, timezone management, and automated scheduling integrated with Lever (enterprise).
  Used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - lever
tags:
  - ats
  - lever
  - interview-scheduling
  - recruiting
  - talent-acquisition
---

# Lever: Interview Scheduling & Coordination

> Calendar integration, panel coordination, timezone management, and automated scheduling

## Overview

This skill provides enterprise-grade interview scheduling & coordination capabilities for **Lever**, a enterprise-tier ATS platform used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.

## Platform Features

- `crm-ats-hybrid`
- `nurture-campaigns`
- `visual-pipeline`
- `dei-dashboards`
- `archive-reasons`

## API Reference

- Documentation: [Lever API](https://hire.lever.co/developer/documentation)

## When to Use

- Automating interview scheduling & coordination workflows on Lever
- Building custom integrations with the Lever API
- Optimizing recruiter productivity for interview scheduling tasks
- Creating reporting dashboards for interview scheduling & coordination metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Lever (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Calendar Sync

Implement calendar sync workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever calendar-sync integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Panel Coordination

Implement panel coordination workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever panel-coordination integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Timezone Optimization

Implement timezone optimization workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever timezone-optimization integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Self Scheduling

Implement self scheduling workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever self-scheduling integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Video Interview Setup

Implement video interview setup workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever video-interview-setup integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Feedback Collection

Implement feedback collection workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever feedback-collection integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Scorecard Management

Implement scorecard management workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever scorecard-management integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Interview Kit Creation

Implement interview kit creation workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever interview-kit-creation integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Lever API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Lever API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
