---
name: ashby-boolean-search
description: >-
  Expert boolean search techniques, X-ray search, sourcing automation, and talent discovery integrated with Ashby (enterprise).
  Used by **Notion**, **Ramp**, **Deel**, **OpenAI**, **Retool**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - ashby
tags:
  - ats
  - ashby
  - boolean-search
  - recruiting
  - talent-acquisition
---

# Ashby: Boolean Search & Advanced Sourcing

> Expert boolean search techniques, X-ray search, sourcing automation, and talent discovery

## Overview

This skill provides enterprise-grade boolean search & advanced sourcing capabilities for **Ashby**, a enterprise-tier ATS platform used by **Notion**, **Ramp**, **Deel**, **OpenAI**, **Retool**.

## Platform Features

- `all-in-one-ats-crm`
- `analytics-first`
- `scheduling-automation`
- `structured-interviewing`
- `custom-reports`

## API Reference

- Documentation: [Ashby API](https://developers.ashbyhq.com/)

## When to Use

- Automating boolean search & advanced sourcing workflows on Ashby
- Building custom integrations with the Ashby API
- Optimizing recruiter productivity for boolean search tasks
- Creating reporting dashboards for boolean search & advanced sourcing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Ashby (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Boolean Operators

Implement boolean operators workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby boolean-operators integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### X Ray Search

Implement x ray search workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby x-ray-search integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Linkedin Sourcing

Implement linkedin sourcing workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby linkedin-sourcing integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Github Sourcing

Implement github sourcing workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby github-sourcing integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Stack Overflow Mining

Implement stack overflow mining workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby stack-overflow-mining integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Passive Candidate Discovery

Implement passive candidate discovery workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby passive-candidate-discovery integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Sourcing Automation

Implement sourcing automation workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby sourcing-automation integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Talent Mapping

Implement talent mapping workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby talent-mapping integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Ashby API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Ashby API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
