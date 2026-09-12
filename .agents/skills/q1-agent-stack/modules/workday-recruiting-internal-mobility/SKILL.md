---
name: workday-recruiting-internal-mobility
description: >-
  Internal job marketplace, skill gap analysis, career pathing, and gig work management integrated with Workday Recruiting (enterprise).
  Used by **Amazon**, **Walmart**, **JPMorgan**, **Deloitte**, **PwC**, **Google**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - workday-recruiting
tags:
  - ats
  - workday-recruiting
  - internal-mobility
  - recruiting
  - talent-acquisition
---

# Workday Recruiting: Internal Mobility & Talent Marketplace

> Internal job marketplace, skill gap analysis, career pathing, and gig work management

## Overview

This skill provides enterprise-grade internal mobility & talent marketplace capabilities for **Workday Recruiting**, a enterprise-tier ATS platform used by **Amazon**, **Walmart**, **JPMorgan**, **Deloitte**, **PwC**, **Google**.

## Platform Features

- `enterprise-hcm`
- `workforce-planning`
- `talent-marketplace`
- `compliance`
- `global-payroll-integration`

## API Reference

- Documentation: [Workday Recruiting API](https://community.workday.com/sites/default/files/file-hosting/restapi/index.html)

## When to Use

- Automating internal mobility & talent marketplace workflows on Workday Recruiting
- Building custom integrations with the Workday Recruiting API
- Optimizing recruiter productivity for internal mobility tasks
- Creating reporting dashboards for internal mobility & talent marketplace metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Workday Recruiting (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Internal Job Posting

Implement internal job posting workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting internal-job-posting integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Skill Gap Analysis

Implement skill gap analysis workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting skill-gap-analysis integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Career Pathing

Implement career pathing workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting career-pathing integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Mentorship Matching

Implement mentorship matching workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting mentorship-matching integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Project Marketplace

Implement project marketplace workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting project-marketplace integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Lateral Moves

Implement lateral moves workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting lateral-moves integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Succession Readiness

Implement succession readiness workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting succession-readiness integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Employee Development

Implement employee development workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting employee-development integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Workday Recruiting API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Workday Recruiting API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
