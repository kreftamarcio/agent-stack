---
name: smartrecruiters-interview-scheduling
description: >-
  Calendar integration, panel coordination, timezone management, and automated scheduling integrated with SmartRecruiters (enterprise).
  Used by **Visa**, **Bosch**, **LinkedIn**, **Skechers**, **IKEA**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - smartrecruiters
tags:
  - ats
  - smartrecruiters
  - interview-scheduling
  - recruiting
  - talent-acquisition
---

# SmartRecruiters: Interview Scheduling & Coordination

> Calendar integration, panel coordination, timezone management, and automated scheduling

## Overview

This skill provides enterprise-grade interview scheduling & coordination capabilities for **SmartRecruiters**, a enterprise-tier ATS platform used by **Visa**, **Bosch**, **LinkedIn**, **Skechers**, **IKEA**.

## Platform Features

- `marketplace-integrations`
- `smartassistant-ai`
- `crm-sourcing`
- `offer-approval`
- `analytics`

## API Reference

- Documentation: [SmartRecruiters API](https://developers.smartrecruiters.com/)

## When to Use

- Automating interview scheduling & coordination workflows on SmartRecruiters
- Building custom integrations with the SmartRecruiters API
- Optimizing recruiter productivity for interview scheduling tasks
- Creating reporting dashboards for interview scheduling & coordination metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than SmartRecruiters (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Calendar Sync

Implement calendar sync workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters calendar-sync integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Panel Coordination

Implement panel coordination workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters panel-coordination integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Timezone Optimization

Implement timezone optimization workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters timezone-optimization integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Self Scheduling

Implement self scheduling workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters self-scheduling integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Video Interview Setup

Implement video interview setup workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters video-interview-setup integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Feedback Collection

Implement feedback collection workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters feedback-collection integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Scorecard Management

Implement scorecard management workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters scorecard-management integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Interview Kit Creation

Implement interview kit creation workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters interview-kit-creation integration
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
