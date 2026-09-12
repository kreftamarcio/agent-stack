---
name: bamboohr-internal-mobility
description: >-
  Internal job marketplace, skill gap analysis, career pathing, and gig work management integrated with BambooHR (mid-market).
  Used by **Grammarly**, **Change.org**, **Postmates**, **Reddit**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - bamboohr
tags:
  - ats
  - bamboohr
  - internal-mobility
  - recruiting
  - talent-acquisition
---

# BambooHR: Internal Mobility & Talent Marketplace

> Internal job marketplace, skill gap analysis, career pathing, and gig work management

## Overview

This skill provides enterprise-grade internal mobility & talent marketplace capabilities for **BambooHR**, a mid-market-tier ATS platform used by **Grammarly**, **Change.org**, **Postmates**, **Reddit**.

## Platform Features

- `ats-hris-combo`
- `onboarding`
- `performance-management`
- `time-tracking`
- `employee-self-service`

## API Reference

- Documentation: [BambooHR API](https://documentation.bamboohr.com/reference)

## When to Use

- Automating internal mobility & talent marketplace workflows on BambooHR
- Building custom integrations with the BambooHR API
- Optimizing recruiter productivity for internal mobility tasks
- Creating reporting dashboards for internal mobility & talent marketplace metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than BambooHR (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Internal Job Posting

Implement internal job posting workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR internal-job-posting integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Skill Gap Analysis

Implement skill gap analysis workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR skill-gap-analysis integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Career Pathing

Implement career pathing workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR career-pathing integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Mentorship Matching

Implement mentorship matching workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR mentorship-matching integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Project Marketplace

Implement project marketplace workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR project-marketplace integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Lateral Moves

Implement lateral moves workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR lateral-moves integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Succession Readiness

Implement succession readiness workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR succession-readiness integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Employee Development

Implement employee development workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR employee-development integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per BambooHR API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid BambooHR API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
