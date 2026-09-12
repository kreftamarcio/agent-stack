---
name: smartrecruiters-employer-branding
description: >-
  Career site optimization, EVP development, social recruiting, and content strategy integrated with SmartRecruiters (enterprise).
  Used by **Visa**, **Bosch**, **LinkedIn**, **Skechers**, **IKEA**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - smartrecruiters
tags:
  - ats
  - smartrecruiters
  - employer-branding
  - recruiting
  - talent-acquisition
---

# SmartRecruiters: Employer Branding & Recruitment Marketing

> Career site optimization, EVP development, social recruiting, and content strategy

## Overview

This skill provides enterprise-grade employer branding & recruitment marketing capabilities for **SmartRecruiters**, a enterprise-tier ATS platform used by **Visa**, **Bosch**, **LinkedIn**, **Skechers**, **IKEA**.

## Platform Features

- `marketplace-integrations`
- `smartassistant-ai`
- `crm-sourcing`
- `offer-approval`
- `analytics`

## API Reference

- Documentation: [SmartRecruiters API](https://developers.smartrecruiters.com/)

## When to Use

- Automating employer branding & recruitment marketing workflows on SmartRecruiters
- Building custom integrations with the SmartRecruiters API
- Optimizing recruiter productivity for employer branding tasks
- Creating reporting dashboards for employer branding & recruitment marketing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than SmartRecruiters (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Career Site Seo

Implement career site seo workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters career-site-seo integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Evp Development

Implement evp development workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters evp-development integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Social Recruiting

Implement social recruiting workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters social-recruiting integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Glassdoor Management

Implement glassdoor management workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters glassdoor-management integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Reviews

Implement employer reviews workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters employer-reviews integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruitment Content

Implement recruitment content workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters recruitment-content integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Job Ad Copywriting

Implement job ad copywriting workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters job-ad-copywriting integration
curl -X GET "https://developers.smartrecruiters.com/" \
  -H "Authorization: Bearer $SMARTRECRUITERS_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Brand Metrics

Implement employer brand metrics workflows optimized for SmartRecruiters. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SmartRecruiters employer-brand-metrics integration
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
