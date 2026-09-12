---
name: ats-interview-scheduling-automation
description: >-
  Automated interview scheduling with calendar sync, timezone handling, panel coordination, and self-scheduling links
domain: automation
license: MIT
tier: advanced
category: interview-scheduling
platform: cross-platform
tags:
  - ats
  - interview-scheduling
  - cross-platform
  - recruiting
  - talent-acquisition
---

# Interview Scheduling Automation

> Automated interview scheduling with calendar sync, timezone handling, panel coordination, and self-scheduling links

## Overview

Eliminate scheduling overhead with intelligent interview automation.

## Scheduling Workflow

```mermaid
sequenceDiagram
  participant R as Recruiter
  participant ATS as ATS Platform
  participant Cal as Calendar API
  participant C as Candidate
  
  R->>ATS: Trigger scheduling
  ATS->>Cal: Check interviewer availability
  Cal-->>ATS: Available slots
  ATS->>C: Send self-scheduling link
  C->>ATS: Select preferred time
  ATS->>Cal: Book calendar events
  ATS->>R: Confirmation + interview kit
  ATS->>C: Confirmation + prep materials
```

## Implementation

```typescript
// Self-scheduling link generator
interface SchedulingConfig {
  interviewers: string[];
  duration: number; // minutes
  timezone: string;
  bufferBefore: number;
  bufferAfter: number;
  workingHours: { start: string; end: string };
  excludeDays: number[]; // 0=Sun, 6=Sat
  maxOptionsToShow: number;
}

async function generateSchedulingLink(
  candidateId: string,
  config: SchedulingConfig,
): Promise<string> {
  const slots = await findCommonAvailability(config);
  return createBookingPage(candidateId, slots);
}
```

## Platform Integrations

| Platform | Method | Calendar Support |
|----------|--------|-----------------|
| Greenhouse | Interview Scheduling API | Google, Outlook |
| Lever | Scheduling via API | Google, Outlook |
| Ashby | Built-in scheduler | Google, Outlook, iCal |
| SmartRecruiters | SmartSchedule | Google, Outlook |
| Workday | Workday Scheduling | Microsoft 365 |

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
