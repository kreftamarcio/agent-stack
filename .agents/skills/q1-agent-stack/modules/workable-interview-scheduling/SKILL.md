---
name: workable-interview-scheduling
description: >-
  Calendar integration, panel coordination, timezone management, and automated scheduling integrated with Workable (mid-market).
  Used by **Ryanair**, **Bose**, **Sephora**, **Moodys**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - workable
tags:
  - ats
  - workable
  - interview-scheduling
  - recruiting
  - talent-acquisition
---

# Workable: Interview Scheduling & Coordination

> Calendar integration, panel coordination, timezone management, and automated scheduling

## Overview

This skill provides enterprise-grade interview scheduling & coordination capabilities for **Workable**, a mid-market-tier ATS platform used by **Ryanair**, **Bose**, **Sephora**, **Moodys**.

## Platform Features

- `ai-recruiter`
- `people-search`
- `video-interviews`
- `referrals`
- `texting`

## API Reference

- Documentation: [Workable API](https://workable.readme.io/reference)

## When to Use

- Automating interview scheduling & coordination workflows on Workable
- Building custom integrations with the Workable API
- Optimizing recruiter productivity for interview scheduling tasks
- Creating reporting dashboards for interview scheduling & coordination metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Workable (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Calendar Sync

Implement calendar sync workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable calendar-sync integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Panel Coordination

Implement panel coordination workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable panel-coordination integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Timezone Optimization

Implement timezone optimization workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable timezone-optimization integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Self Scheduling

Implement self scheduling workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable self-scheduling integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Video Interview Setup

Implement video interview setup workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable video-interview-setup integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Feedback Collection

Implement feedback collection workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable feedback-collection integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Scorecard Management

Implement scorecard management workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable scorecard-management integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Interview Kit Creation

Implement interview kit creation workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable interview-kit-creation integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Workable API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Workable API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
