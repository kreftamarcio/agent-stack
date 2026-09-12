---
name: bullhorn-assessment-integration
description: >-
  Skills testing, cognitive assessments, coding challenges, and background verification integrated with Bullhorn (enterprise).
  Used by **Randstad**, **Adecco**, **ManpowerGroup**, **Robert Half**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - bullhorn
tags:
  - ats
  - bullhorn
  - assessment-integration
  - recruiting
  - talent-acquisition
---

# Bullhorn: Assessment & Background Check Integration

> Skills testing, cognitive assessments, coding challenges, and background verification

## Overview

This skill provides enterprise-grade assessment & background check integration capabilities for **Bullhorn**, a enterprise-tier ATS platform used by **Randstad**, **Adecco**, **ManpowerGroup**, **Robert Half**.

## Platform Features

- `staffing-crm`
- `vms-integration`
- `credential-management`
- `shift-scheduling`
- `automation`

## API Reference

- Documentation: [Bullhorn API](https://bullhorn.github.io/rest-api-docs/)

## When to Use

- Automating assessment & background check integration workflows on Bullhorn
- Building custom integrations with the Bullhorn API
- Optimizing recruiter productivity for assessment integration tasks
- Creating reporting dashboards for assessment & background check integration metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Bullhorn (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Skills Assessment

Implement skills assessment workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn skills-assessment integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Cognitive Testing

Implement cognitive testing workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn cognitive-testing integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Coding Challenges

Implement coding challenges workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn coding-challenges integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Personality Assessment

Implement personality assessment workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn personality-assessment integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Background Verification

Implement background verification workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn background-verification integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Drug Screening

Implement drug screening workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn drug-screening integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Reference Checks

Implement reference checks workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn reference-checks integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Work Sample Tests

Implement work sample tests workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn work-sample-tests integration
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
