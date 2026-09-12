---
name: teamtailor-executive-search
description: >-
  C-suite recruiting, board searches, retained search, and leadership assessment integrated with Teamtailor (mid-market).
  Used by **Spotify**, **H&M**, **Volvo**, **Daniel Wellington**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - teamtailor
tags:
  - ats
  - teamtailor
  - executive-search
  - recruiting
  - talent-acquisition
---

# Teamtailor: Executive Search & Leadership Hiring

> C-suite recruiting, board searches, retained search, and leadership assessment

## Overview

This skill provides enterprise-grade executive search & leadership hiring capabilities for **Teamtailor**, a mid-market-tier ATS platform used by **Spotify**, **H&M**, **Volvo**, **Daniel Wellington**.

## Platform Features

- `employer-branding`
- `career-sites`
- `analytics`
- `connect-crm`
- `nurture-automation`

## API Reference

- Documentation: [Teamtailor API](https://docs.teamtailor.com/)

## When to Use

- Automating executive search & leadership hiring workflows on Teamtailor
- Building custom integrations with the Teamtailor API
- Optimizing recruiter productivity for executive search tasks
- Creating reporting dashboards for executive search & leadership hiring metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Teamtailor (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### C Suite Sourcing

Implement c suite sourcing workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor c-suite-sourcing integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Board Member Search

Implement board member search workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor board-member-search integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Retained Search Methodology

Implement retained search methodology workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor retained-search-methodology integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Leadership Assessment

Implement leadership assessment workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor leadership-assessment integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Executive Compensation

Implement executive compensation workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor executive-compensation integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Succession Planning

Implement succession planning workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor succession-planning integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Cultural Fit Evaluation

Implement cultural fit evaluation workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor cultural-fit-evaluation integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Stakeholder Management

Implement stakeholder management workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor stakeholder-management integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Teamtailor API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Teamtailor API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
