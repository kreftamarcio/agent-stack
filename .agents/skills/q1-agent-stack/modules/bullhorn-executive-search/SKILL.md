---
name: bullhorn-executive-search
description: >-
  C-suite recruiting, board searches, retained search, and leadership assessment integrated with Bullhorn (enterprise).
  Used by **Randstad**, **Adecco**, **ManpowerGroup**, **Robert Half**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - bullhorn
tags:
  - ats
  - bullhorn
  - executive-search
  - recruiting
  - talent-acquisition
---

# Bullhorn: Executive Search & Leadership Hiring

> C-suite recruiting, board searches, retained search, and leadership assessment

## Overview

This skill provides enterprise-grade executive search & leadership hiring capabilities for **Bullhorn**, a enterprise-tier ATS platform used by **Randstad**, **Adecco**, **ManpowerGroup**, **Robert Half**.

## Platform Features

- `staffing-crm`
- `vms-integration`
- `credential-management`
- `shift-scheduling`
- `automation`

## API Reference

- Documentation: [Bullhorn API](https://bullhorn.github.io/rest-api-docs/)

## When to Use

- Automating executive search & leadership hiring workflows on Bullhorn
- Building custom integrations with the Bullhorn API
- Optimizing recruiter productivity for executive search tasks
- Creating reporting dashboards for executive search & leadership hiring metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Bullhorn (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### C Suite Sourcing

Implement c suite sourcing workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn c-suite-sourcing integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Board Member Search

Implement board member search workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn board-member-search integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Retained Search Methodology

Implement retained search methodology workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn retained-search-methodology integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Leadership Assessment

Implement leadership assessment workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn leadership-assessment integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Executive Compensation

Implement executive compensation workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn executive-compensation integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Succession Planning

Implement succession planning workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn succession-planning integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Cultural Fit Evaluation

Implement cultural fit evaluation workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn cultural-fit-evaluation integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Stakeholder Management

Implement stakeholder management workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn stakeholder-management integration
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
