---
name: breezy-hr-employer-branding
description: >-
  Career site optimization, EVP development, social recruiting, and content strategy integrated with Breezy HR (smb).
  Used by **Small-mid enterprises worldwide**.
domain: automation
license: MIT
tier: smb
platforms:
  - breezy-hr
tags:
  - ats
  - breezy-hr
  - employer-branding
  - recruiting
  - talent-acquisition
---

# Breezy HR: Employer Branding & Recruitment Marketing

> Career site optimization, EVP development, social recruiting, and content strategy

## Overview

This skill provides enterprise-grade employer branding & recruitment marketing capabilities for **Breezy HR**, a smb-tier ATS platform used by **Small-mid enterprises worldwide**.

## Platform Features

- `drag-drop-pipeline`
- `automated-scheduling`
- `job-board-distribution`
- `team-collaboration`
- `gdpr-tools`

## API Reference

- Documentation: [Breezy HR API](https://developer.breezy.hr/)

## When to Use

- Automating employer branding & recruitment marketing workflows on Breezy HR
- Building custom integrations with the Breezy HR API
- Optimizing recruiter productivity for employer branding tasks
- Creating reporting dashboards for employer branding & recruitment marketing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Breezy HR (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Career Site Seo

Implement career site seo workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR career-site-seo integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Evp Development

Implement evp development workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR evp-development integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Social Recruiting

Implement social recruiting workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR social-recruiting integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Glassdoor Management

Implement glassdoor management workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR glassdoor-management integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Reviews

Implement employer reviews workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR employer-reviews integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruitment Content

Implement recruitment content workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR recruitment-content integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Job Ad Copywriting

Implement job ad copywriting workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR job-ad-copywriting integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Brand Metrics

Implement employer brand metrics workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR employer-brand-metrics integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Breezy HR API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Breezy HR API credentials
- Rate limits apply per platform tier
- Some features require smb-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
