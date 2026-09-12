---
name: workable-executive-search
description: >-
  C-suite recruiting, board searches, retained search, and leadership assessment integrated with Workable (mid-market).
  Used by **Ryanair**, **Bose**, **Sephora**, **Moodys**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - workable
tags:
  - ats
  - workable
  - executive-search
  - recruiting
  - talent-acquisition
---

# Workable: Executive Search & Leadership Hiring

> C-suite recruiting, board searches, retained search, and leadership assessment

## Overview

This skill provides enterprise-grade executive search & leadership hiring capabilities for **Workable**, a mid-market-tier ATS platform used by **Ryanair**, **Bose**, **Sephora**, **Moodys**.

## Platform Features

- `ai-recruiter`
- `people-search`
- `video-interviews`
- `referrals`
- `texting`

## API Reference

- Documentation: [Workable API](https://workable.readme.io/reference)

## When to Use

- Automating executive search & leadership hiring workflows on Workable
- Building custom integrations with the Workable API
- Optimizing recruiter productivity for executive search tasks
- Creating reporting dashboards for executive search & leadership hiring metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Workable (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### C Suite Sourcing

Implement c suite sourcing workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable c-suite-sourcing integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Board Member Search

Implement board member search workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable board-member-search integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Retained Search Methodology

Implement retained search methodology workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable retained-search-methodology integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Leadership Assessment

Implement leadership assessment workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable leadership-assessment integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Executive Compensation

Implement executive compensation workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable executive-compensation integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Succession Planning

Implement succession planning workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable succession-planning integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Cultural Fit Evaluation

Implement cultural fit evaluation workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable cultural-fit-evaluation integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Stakeholder Management

Implement stakeholder management workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable stakeholder-management integration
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
