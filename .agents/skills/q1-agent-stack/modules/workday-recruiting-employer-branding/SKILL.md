---
name: workday-recruiting-employer-branding
description: >-
  Career site optimization, EVP development, social recruiting, and content strategy integrated with Workday Recruiting (enterprise).
  Used by **Amazon**, **Walmart**, **JPMorgan**, **Deloitte**, **PwC**, **Google**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - workday-recruiting
tags:
  - ats
  - workday-recruiting
  - employer-branding
  - recruiting
  - talent-acquisition
---

# Workday Recruiting: Employer Branding & Recruitment Marketing

> Career site optimization, EVP development, social recruiting, and content strategy

## Overview

This skill provides enterprise-grade employer branding & recruitment marketing capabilities for **Workday Recruiting**, a enterprise-tier ATS platform used by **Amazon**, **Walmart**, **JPMorgan**, **Deloitte**, **PwC**, **Google**.

## Platform Features

- `enterprise-hcm`
- `workforce-planning`
- `talent-marketplace`
- `compliance`
- `global-payroll-integration`

## API Reference

- Documentation: [Workday Recruiting API](https://community.workday.com/sites/default/files/file-hosting/restapi/index.html)

## When to Use

- Automating employer branding & recruitment marketing workflows on Workday Recruiting
- Building custom integrations with the Workday Recruiting API
- Optimizing recruiter productivity for employer branding tasks
- Creating reporting dashboards for employer branding & recruitment marketing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Workday Recruiting (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Career Site Seo

Implement career site seo workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting career-site-seo integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Evp Development

Implement evp development workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting evp-development integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Social Recruiting

Implement social recruiting workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting social-recruiting integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Glassdoor Management

Implement glassdoor management workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting glassdoor-management integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Reviews

Implement employer reviews workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting employer-reviews integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruitment Content

Implement recruitment content workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting recruitment-content integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Job Ad Copywriting

Implement job ad copywriting workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting job-ad-copywriting integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Brand Metrics

Implement employer brand metrics workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting employer-brand-metrics integration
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
