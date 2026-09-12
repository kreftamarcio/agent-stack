---
name: bullhorn-interview-scheduling
description: >-
  Calendar integration, panel coordination, timezone management, and automated scheduling integrated with Bullhorn (enterprise).
  Used by **Randstad**, **Adecco**, **ManpowerGroup**, **Robert Half**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - bullhorn
tags:
  - ats
  - bullhorn
  - interview-scheduling
  - recruiting
  - talent-acquisition
---

# Bullhorn: Interview Scheduling & Coordination

> Calendar integration, panel coordination, timezone management, and automated scheduling

## Overview

This skill provides enterprise-grade interview scheduling & coordination capabilities for **Bullhorn**, a enterprise-tier ATS platform used by **Randstad**, **Adecco**, **ManpowerGroup**, **Robert Half**.

## Platform Features

- `staffing-crm`
- `vms-integration`
- `credential-management`
- `shift-scheduling`
- `automation`

## API Reference

- Documentation: [Bullhorn API](https://bullhorn.github.io/rest-api-docs/)

## When to Use

- Automating interview scheduling & coordination workflows on Bullhorn
- Building custom integrations with the Bullhorn API
- Optimizing recruiter productivity for interview scheduling tasks
- Creating reporting dashboards for interview scheduling & coordination metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Bullhorn (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Calendar Sync

Implement calendar sync workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn calendar-sync integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Panel Coordination

Implement panel coordination workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn panel-coordination integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Timezone Optimization

Implement timezone optimization workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn timezone-optimization integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Self Scheduling

Implement self scheduling workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn self-scheduling integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Video Interview Setup

Implement video interview setup workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn video-interview-setup integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Feedback Collection

Implement feedback collection workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn feedback-collection integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Scorecard Management

Implement scorecard management workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn scorecard-management integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Interview Kit Creation

Implement interview kit creation workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn interview-kit-creation integration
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
