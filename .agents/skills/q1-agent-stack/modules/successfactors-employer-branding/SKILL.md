---
name: successfactors-employer-branding
description: >-
  Career site optimization, EVP development, social recruiting, and content strategy integrated with SAP SuccessFactors Recruiting (enterprise).
  Used by **Siemens**, **BMW**, **Nestlé**, **Shell**, **Unilever**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - successfactors
tags:
  - ats
  - successfactors
  - employer-branding
  - recruiting
  - talent-acquisition
---

# SAP SuccessFactors Recruiting: Employer Branding & Recruitment Marketing

> Career site optimization, EVP development, social recruiting, and content strategy

## Overview

This skill provides enterprise-grade employer branding & recruitment marketing capabilities for **SAP SuccessFactors Recruiting**, a enterprise-tier ATS platform used by **Siemens**, **BMW**, **Nestlé**, **Shell**, **Unilever**.

## Platform Features

- `global-recruiting`
- `candidate-relationship`
- `job-distribution`
- `offer-management`
- `integration-center`

## API Reference

- Documentation: [SAP SuccessFactors Recruiting API](https://api.sap.com/package/SuccessFactorsRecruiting/)

## When to Use

- Automating employer branding & recruitment marketing workflows on SAP SuccessFactors Recruiting
- Building custom integrations with the SAP SuccessFactors Recruiting API
- Optimizing recruiter productivity for employer branding tasks
- Creating reporting dashboards for employer branding & recruitment marketing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than SAP SuccessFactors Recruiting (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Career Site Seo

Implement career site seo workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting career-site-seo integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Evp Development

Implement evp development workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting evp-development integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Social Recruiting

Implement social recruiting workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting social-recruiting integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Glassdoor Management

Implement glassdoor management workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting glassdoor-management integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Reviews

Implement employer reviews workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting employer-reviews integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruitment Content

Implement recruitment content workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting recruitment-content integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Job Ad Copywriting

Implement job ad copywriting workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting job-ad-copywriting integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Brand Metrics

Implement employer brand metrics workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting employer-brand-metrics integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per SAP SuccessFactors Recruiting API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid SAP SuccessFactors Recruiting API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
