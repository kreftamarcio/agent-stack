---
name: workable-assessment-integration
description: >-
  Skills testing, cognitive assessments, coding challenges, and background verification integrated with Workable (mid-market).
  Used by **Ryanair**, **Bose**, **Sephora**, **Moodys**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - workable
tags:
  - ats
  - workable
  - assessment-integration
  - recruiting
  - talent-acquisition
---

# Workable: Assessment & Background Check Integration

> Skills testing, cognitive assessments, coding challenges, and background verification

## Overview

This skill provides enterprise-grade assessment & background check integration capabilities for **Workable**, a mid-market-tier ATS platform used by **Ryanair**, **Bose**, **Sephora**, **Moodys**.

## Platform Features

- `ai-recruiter`
- `people-search`
- `video-interviews`
- `referrals`
- `texting`

## API Reference

- Documentation: [Workable API](https://workable.readme.io/reference)

## When to Use

- Automating assessment & background check integration workflows on Workable
- Building custom integrations with the Workable API
- Optimizing recruiter productivity for assessment integration tasks
- Creating reporting dashboards for assessment & background check integration metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Workable (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Skills Assessment

Implement skills assessment workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable skills-assessment integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Cognitive Testing

Implement cognitive testing workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable cognitive-testing integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Coding Challenges

Implement coding challenges workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable coding-challenges integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Personality Assessment

Implement personality assessment workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable personality-assessment integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Background Verification

Implement background verification workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable background-verification integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Drug Screening

Implement drug screening workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable drug-screening integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Reference Checks

Implement reference checks workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable reference-checks integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Work Sample Tests

Implement work sample tests workflows optimized for Workable. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workable work-sample-tests integration
curl -X GET "https://workable.readme.io/reference" \
  -H "Authorization: Bearer $WORKABLE_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Workable API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Workable API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
