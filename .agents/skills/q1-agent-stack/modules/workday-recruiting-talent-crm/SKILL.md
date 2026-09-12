---
name: workday-recruiting-talent-crm
description: >-
  Candidate engagement, nurture campaigns, talent pools, and relationship tracking integrated with Workday Recruiting (enterprise).
  Used by **Amazon**, **Walmart**, **JPMorgan**, **Deloitte**, **PwC**, **Google**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - workday-recruiting
tags:
  - ats
  - workday-recruiting
  - talent-crm
  - recruiting
  - talent-acquisition
---

# Workday Recruiting: Talent CRM & Candidate Relationship Management

> Candidate engagement, nurture campaigns, talent pools, and relationship tracking

## Overview

This skill provides enterprise-grade talent crm & candidate relationship management capabilities for **Workday Recruiting**, a enterprise-tier ATS platform used by **Amazon**, **Walmart**, **JPMorgan**, **Deloitte**, **PwC**, **Google**.

## Platform Features

- `enterprise-hcm`
- `workforce-planning`
- `talent-marketplace`
- `compliance`
- `global-payroll-integration`

## API Reference

- Documentation: [Workday Recruiting API](https://community.workday.com/sites/default/files/file-hosting/restapi/index.html)

## When to Use

- Automating talent crm & candidate relationship management workflows on Workday Recruiting
- Building custom integrations with the Workday Recruiting API
- Optimizing recruiter productivity for talent crm tasks
- Creating reporting dashboards for talent crm & candidate relationship management metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Workday Recruiting (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Talent Pools

Implement talent pools workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting talent-pools integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Nurture Campaigns

Implement nurture campaigns workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting nurture-campaigns integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Drip Sequences

Implement drip sequences workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting drip-sequences integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Candidate Engagement Scoring

Implement candidate engagement scoring workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting candidate-engagement-scoring integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Silver Medalist Tracking

Implement silver medalist tracking workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting silver-medalist-tracking integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Alumni Networks

Implement alumni networks workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting alumni-networks integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Referral Programs

Implement referral programs workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting referral-programs integration
curl -X GET "https://community.workday.com/sites/default/files/file-hosting/restapi/index.html" \
  -H "Authorization: Bearer $WORKDAY_RECRUITING_API_KEY" \
  -H "Content-Type: application/json"
```

### Event Recruiting

Implement event recruiting workflows optimized for Workday Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Workday Recruiting event-recruiting integration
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
