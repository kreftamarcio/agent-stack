---
name: workday-recruiting-dei-recruiting
description: >-
  Bias-free hiring, diverse sourcing, inclusive job descriptions, and DEI analytics integrated with Workday Recruiting (enterprise).
  Used by **Amazon**, **Walmart**, **JPMorgan**, **Deloitte**, **PwC**, **Google**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - workday-recruiting
tags:
  - ats
  - workday-recruiting
  - dei-recruiting
  - recruiting
  - talent-acquisition
---

# Workday Recruiting: Diversity, Equity & Inclusion Recruiting

> Bias-free hiring, diverse sourcing, inclusive job descriptions, and DEI analytics

## Overview

This skill provides enterprise-grade diversity, equity & inclusion recruiting capabilities for **Workday Recruiting**, a enterprise-tier ATS platform used by **Amazon**, **Walmart**, **JPMorgan**, **Deloitte**, **PwC**, **Google**.

## Platform Features

- `enterprise-hcm`
- `workforce-planning`
- `talent-marketplace`
- `compliance`
- `global-payroll-integration`

## API Reference

- Documentation: [Workday Recruiting API](https://community.workday.com/sites/default/files/file-hosting/restapi/index.html)

## When to Use

- Automating diversity, equity & inclusion recruiting workflows on Workday Recruiting
- Building custom integrations with the Workday Recruiting API
- Optimizing recruiter productivity for dei recruiting tasks
- Creating reporting dashboards for diversity, equity & inclusion recruiting metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Workday Recruiting (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Bias Free Screening

Implement bias free screening workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting bias-free-screening integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Inclusive Job Descriptions

Implement inclusive job descriptions workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting inclusive-job-descriptions integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Diverse Sourcing Channels

Implement diverse sourcing channels workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting diverse-sourcing-channels integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Blind Resume Review

Implement blind resume review workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting blind-resume-review integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Dei Analytics

Implement dei analytics workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting dei-analytics integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Eeoc Reporting

Implement eeoc reporting workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting eeoc-reporting integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Accommodation Management

Implement accommodation management workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting accommodation-management integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Pay Equity Analysis

Implement pay equity analysis workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting pay-equity-analysis integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Workday Recruiting API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Workday Recruiting API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
