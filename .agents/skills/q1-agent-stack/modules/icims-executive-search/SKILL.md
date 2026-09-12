---
name: icims-executive-search
description: >-
  C-suite recruiting, board searches, retained search, and leadership assessment integrated with iCIMS Talent Cloud (enterprise).
  Used by **Microsoft**, **UnitedHealth**, **Target**, **Uber**, **Goldman Sachs**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - icims
tags:
  - ats
  - icims
  - executive-search
  - recruiting
  - talent-acquisition
---

# iCIMS Talent Cloud: Executive Search & Leadership Hiring

> C-suite recruiting, board searches, retained search, and leadership assessment

## Overview

This skill provides enterprise-grade executive search & leadership hiring capabilities for **iCIMS Talent Cloud**, a enterprise-tier ATS platform used by **Microsoft**, **UnitedHealth**, **Target**, **Uber**, **Goldman Sachs**.

## Platform Features

- `talent-cloud-platform`
- `career-sites`
- `text-engagement`
- `offer-management`
- `video-interviews`

## API Reference

- Documentation: [iCIMS Talent Cloud API](https://developer.icims.com/)

## When to Use

- Automating executive search & leadership hiring workflows on iCIMS Talent Cloud
- Building custom integrations with the iCIMS Talent Cloud API
- Optimizing recruiter productivity for executive search tasks
- Creating reporting dashboards for executive search & leadership hiring metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than iCIMS Talent Cloud (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### C Suite Sourcing

Implement c suite sourcing workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud c-suite-sourcing integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### Board Member Search

Implement board member search workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud board-member-search integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### Retained Search Methodology

Implement retained search methodology workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud retained-search-methodology integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### Leadership Assessment

Implement leadership assessment workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud leadership-assessment integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### Executive Compensation

Implement executive compensation workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud executive-compensation integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### Succession Planning

Implement succession planning workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud succession-planning integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### Cultural Fit Evaluation

Implement cultural fit evaluation workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud cultural-fit-evaluation integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### Stakeholder Management

Implement stakeholder management workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud stakeholder-management integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per iCIMS Talent Cloud API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid iCIMS Talent Cloud API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
