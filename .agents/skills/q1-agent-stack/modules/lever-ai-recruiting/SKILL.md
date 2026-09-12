---
name: lever-ai-recruiting
description: >-
  Machine learning models for hiring, conversational AI, chatbots, and predictive hiring integrated with Lever (enterprise).
  Used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - lever
tags:
  - ats
  - lever
  - ai-recruiting
  - recruiting
  - talent-acquisition
---

# Lever: AI-Powered Recruiting Tools

> Machine learning models for hiring, conversational AI, chatbots, and predictive hiring

## Overview

This skill provides enterprise-grade ai-powered recruiting tools capabilities for **Lever**, a enterprise-tier ATS platform used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.

## Platform Features

- `crm-ats-hybrid`
- `nurture-campaigns`
- `visual-pipeline`
- `dei-dashboards`
- `archive-reasons`

## API Reference

- Documentation: [Lever API](https://hire.lever.co/developer/documentation)

## When to Use

- Automating ai-powered recruiting tools workflows on Lever
- Building custom integrations with the Lever API
- Optimizing recruiter productivity for ai recruiting tasks
- Creating reporting dashboards for ai-powered recruiting tools metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Lever (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Ai Candidate Matching

Implement ai candidate matching workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever ai-candidate-matching integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Chatbot Screening

Implement chatbot screening workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever chatbot-screening integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Predictive Hiring Models

Implement predictive hiring models workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever predictive-hiring-models integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Nlp Job Matching

Implement nlp job matching workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever nlp-job-matching integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Automated Outreach

Implement automated outreach workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever automated-outreach integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Sentiment Analysis

Implement sentiment analysis workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever sentiment-analysis integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Attrition Prediction

Implement attrition prediction workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever attrition-prediction integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Talent Intelligence

Implement talent intelligence workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever talent-intelligence integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Lever API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Lever API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
