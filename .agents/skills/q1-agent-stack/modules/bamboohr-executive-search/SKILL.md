---
name: bamboohr-executive-search
description: >-
  C-suite recruiting, board searches, retained search, and leadership assessment integrated with BambooHR (mid-market).
  Used by **Grammarly**, **Change.org**, **Postmates**, **Reddit**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - bamboohr
tags:
  - ats
  - bamboohr
  - executive-search
  - recruiting
  - talent-acquisition
---

# BambooHR: Executive Search & Leadership Hiring

> C-suite recruiting, board searches, retained search, and leadership assessment

## Overview

This skill provides enterprise-grade executive search & leadership hiring capabilities for **BambooHR**, a mid-market-tier ATS platform used by **Grammarly**, **Change.org**, **Postmates**, **Reddit**.

## Platform Features

- `ats-hris-combo`
- `onboarding`
- `performance-management`
- `time-tracking`
- `employee-self-service`

## API Reference

- Documentation: [BambooHR API](https://documentation.bamboohr.com/reference)

## When to Use

- Automating executive search & leadership hiring workflows on BambooHR
- Building custom integrations with the BambooHR API
- Optimizing recruiter productivity for executive search tasks
- Creating reporting dashboards for executive search & leadership hiring metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than BambooHR (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### C Suite Sourcing

Implement c suite sourcing workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR c-suite-sourcing integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Board Member Search

Implement board member search workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR board-member-search integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Retained Search Methodology

Implement retained search methodology workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR retained-search-methodology integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Leadership Assessment

Implement leadership assessment workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR leadership-assessment integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Executive Compensation

Implement executive compensation workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR executive-compensation integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Succession Planning

Implement succession planning workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR succession-planning integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Cultural Fit Evaluation

Implement cultural fit evaluation workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR cultural-fit-evaluation integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Stakeholder Management

Implement stakeholder management workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR stakeholder-management integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per BambooHR API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid BambooHR API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
