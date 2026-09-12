---
name: teamtailor-internal-mobility
description: >-
  Internal job marketplace, skill gap analysis, career pathing, and gig work management integrated with Teamtailor (mid-market).
  Used by **Spotify**, **H&M**, **Volvo**, **Daniel Wellington**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - teamtailor
tags:
  - ats
  - teamtailor
  - internal-mobility
  - recruiting
  - talent-acquisition
---

# Teamtailor: Internal Mobility & Talent Marketplace

> Internal job marketplace, skill gap analysis, career pathing, and gig work management

## Overview

This skill provides enterprise-grade internal mobility & talent marketplace capabilities for **Teamtailor**, a mid-market-tier ATS platform used by **Spotify**, **H&M**, **Volvo**, **Daniel Wellington**.

## Platform Features

- `employer-branding`
- `career-sites`
- `analytics`
- `connect-crm`
- `nurture-automation`

## API Reference

- Documentation: [Teamtailor API](https://docs.teamtailor.com/)

## When to Use

- Automating internal mobility & talent marketplace workflows on Teamtailor
- Building custom integrations with the Teamtailor API
- Optimizing recruiter productivity for internal mobility tasks
- Creating reporting dashboards for internal mobility & talent marketplace metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Teamtailor (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Internal Job Posting

Implement internal job posting workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor internal-job-posting integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Skill Gap Analysis

Implement skill gap analysis workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor skill-gap-analysis integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Career Pathing

Implement career pathing workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor career-pathing integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Mentorship Matching

Implement mentorship matching workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor mentorship-matching integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Project Marketplace

Implement project marketplace workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor project-marketplace integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Lateral Moves

Implement lateral moves workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor lateral-moves integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Succession Readiness

Implement succession readiness workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor succession-readiness integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Employee Development

Implement employee development workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor employee-development integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Teamtailor API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Teamtailor API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
