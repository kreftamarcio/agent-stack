---
name: ats-candidate-experience-optimizer
description: >-
  Optimize every touchpoint of the candidate journey with NPS tracking, communication automation, and experience scoring
domain: automation
license: MIT
tier: advanced
category: talent-crm
platform: cross-platform
tags:
  - ats
  - talent-crm
  - cross-platform
  - recruiting
  - talent-acquisition
---

# Candidate Experience Optimizer

> Optimize every touchpoint of the candidate journey with NPS tracking, communication automation, and experience scoring

## Overview

Deliver a world-class candidate experience that converts top talent and builds employer brand.

## Candidate Journey Map

```mermaid
graph LR
  A[Awareness] --> B[Interest]
  B --> C[Application]
  C --> D[Screen]
  D --> E[Interview]
  E --> F[Offer]
  F --> G[Onboard]
  
  A -.-> A1[Career Site]
  B -.-> B1[Job Description]
  C -.-> C1[Apply Flow]
  D -.-> D1[Status Updates]
  E -.-> E1[Scheduling UX]
  F -.-> F1[Negotiation UX]
  G -.-> G1[Pre-boarding]
```

## Communication Templates

```typescript
const COMMUNICATION_TOUCHPOINTS = {
  applicationReceived: {
    channel: "email",
    timing: "immediate",
    template: "application_confirmation",
    personalization: ["candidateName", "roleName", "nextSteps"],
  },
  screeningComplete: {
    channel: "email",
    timing: "within_24h",
    template: "screening_update",
    personalization: ["candidateName", "outcome", "feedback"],
  },
  interviewScheduled: {
    channel: "email+sms",
    timing: "immediate",
    template: "interview_details",
    personalization: ["candidateName", "interviewerName", "datetime", "location", "prepMaterials"],
  },
  postInterview: {
    channel: "email",
    timing: "within_48h",
    template: "post_interview_update",
    personalization: ["candidateName", "nextSteps", "timeline"],
  },
  rejection: {
    channel: "email",
    timing: "within_24h",
    template: "respectful_rejection",
    personalization: ["candidateName", "feedback", "futureOpportunities"],
  },
};
```

## CNPS (Candidate Net Promoter Score)

```bash
# Survey automation
# Send at 3 touchpoints: post-application, post-interview, post-decision
# Target: CNPS >= 60 (world-class)
```

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
