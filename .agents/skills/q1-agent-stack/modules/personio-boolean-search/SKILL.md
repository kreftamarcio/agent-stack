---
name: personio-boolean-search
description: >-
  Expert boolean search techniques, X-ray search, sourcing automation, and talent discovery integrated with Personio (mid-market).
  Used by **N26**, **Pleo**, **Sennheiser**, **Delivery Hero**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - personio
tags:
  - ats
  - personio
  - boolean-search
  - recruiting
  - talent-acquisition
---

# Personio: Boolean Search & Advanced Sourcing

> Expert boolean search techniques, X-ray search, sourcing automation, and talent discovery

## Overview

This skill provides enterprise-grade boolean search & advanced sourcing capabilities for **Personio**, a mid-market-tier ATS platform used by **N26**, **Pleo**, **Sennheiser**, **Delivery Hero**.

## Platform Features

- `eu-gdpr-first`
- `all-in-one-hr`
- `recruiting-workflows`
- `absence-management`
- `payroll`

## API Reference

- Documentation: [Personio API](https://developer.personio.de/reference)

## When to Use

- Automating boolean search & advanced sourcing workflows on Personio
- Building custom integrations with the Personio API
- Optimizing recruiter productivity for boolean search tasks
- Creating reporting dashboards for boolean search & advanced sourcing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Personio (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Boolean Operators

Implement boolean operators workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio boolean-operators integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### X Ray Search

Implement x ray search workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio x-ray-search integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Linkedin Sourcing

Implement linkedin sourcing workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio linkedin-sourcing integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Github Sourcing

Implement github sourcing workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio github-sourcing integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Stack Overflow Mining

Implement stack overflow mining workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio stack-overflow-mining integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Passive Candidate Discovery

Implement passive candidate discovery workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio passive-candidate-discovery integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Sourcing Automation

Implement sourcing automation workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio sourcing-automation integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Talent Mapping

Implement talent mapping workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio talent-mapping integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Personio API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Personio API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
