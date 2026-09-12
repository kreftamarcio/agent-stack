---
name: personio-assessment-integration
description: >-
  Skills testing, cognitive assessments, coding challenges, and background verification integrated with Personio (mid-market).
  Used by **N26**, **Pleo**, **Sennheiser**, **Delivery Hero**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - personio
tags:
  - ats
  - personio
  - assessment-integration
  - recruiting
  - talent-acquisition
---

# Personio: Assessment & Background Check Integration

> Skills testing, cognitive assessments, coding challenges, and background verification

## Overview

This skill provides enterprise-grade assessment & background check integration capabilities for **Personio**, a mid-market-tier ATS platform used by **N26**, **Pleo**, **Sennheiser**, **Delivery Hero**.

## Platform Features

- `eu-gdpr-first`
- `all-in-one-hr`
- `recruiting-workflows`
- `absence-management`
- `payroll`

## API Reference

- Documentation: [Personio API](https://developer.personio.de/reference)

## When to Use

- Automating assessment & background check integration workflows on Personio
- Building custom integrations with the Personio API
- Optimizing recruiter productivity for assessment integration tasks
- Creating reporting dashboards for assessment & background check integration metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Personio (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Skills Assessment

Implement skills assessment workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio skills-assessment integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Cognitive Testing

Implement cognitive testing workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio cognitive-testing integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Coding Challenges

Implement coding challenges workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio coding-challenges integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Personality Assessment

Implement personality assessment workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio personality-assessment integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Background Verification

Implement background verification workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio background-verification integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Drug Screening

Implement drug screening workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio drug-screening integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Reference Checks

Implement reference checks workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio reference-checks integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Work Sample Tests

Implement work sample tests workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio work-sample-tests integration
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
