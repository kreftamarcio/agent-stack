---
name: ats-webhook-integration-hub
description: >-
  Universal webhook integration hub for connecting ATS platforms with HRIS, background check, assessment, and communication tools
domain: automation
license: MIT
tier: expert
category: ats-api-integration
platform: cross-platform
tags:
  - ats
  - ats-api-integration
  - cross-platform
  - recruiting
  - talent-acquisition
---

# ATS Webhook Integration Hub

> Universal webhook integration hub for connecting ATS platforms with HRIS, background check, assessment, and communication tools

## Overview

Build a unified webhook infrastructure connecting your ATS to the entire HR tech stack.

## Architecture

```mermaid
graph TD
  ATS[ATS Platform] -->|webhooks| HUB[Integration Hub]
  HUB --> HRIS[HRIS System]
  HUB --> BGC[Background Check]
  HUB --> ASSESS[Assessments]
  HUB --> COMM[Communications]
  HUB --> PAYROLL[Payroll]
  HUB --> LMS[Learning]
  HUB --> ANALYTICS[Analytics]
  
  subgraph "Event Types"
    E1[candidate.created]
    E2[candidate.stage_changed]
    E3[offer.sent]
    E4[offer.accepted]
    E5[candidate.hired]
  end
```

## Implementation

```typescript
// Universal ATS webhook handler
import { z } from "zod";

const WebhookEventSchema = z.object({
  source: z.enum(["greenhouse", "lever", "ashby", "workday", "icims", "smartrecruiters"]),
  event: z.string(),
  timestamp: z.string().datetime(),
  payload: z.record(z.unknown()),
  signature: z.string(),
});

type WebhookEvent = z.infer<typeof WebhookEventSchema>;

async function handleWebhook(event: WebhookEvent): Promise<void> {
  // 1. Verify signature
  if (!verifySignature(event)) throw new Error("Invalid signature");
  
  // 2. Normalize event across platforms
  const normalized = normalizeEvent(event);
  
  // 3. Route to handlers
  const handlers = getHandlers(normalized.event);
  await Promise.all(handlers.map(h => h(normalized)));
  
  // 4. Log for audit
  await auditLog(normalized);
}
```

## Webhook Events by Platform

| Event | Greenhouse | Lever | Ashby | Workday |
|-------|-----------|-------|-------|---------|
| Candidate Created | ✅ | ✅ | ✅ | ✅ |
| Stage Changed | ✅ | ✅ | ✅ | ⚠️ |
| Offer Sent | ✅ | ✅ | ✅ | ✅ |
| Offer Accepted | ✅ | ✅ | ✅ | ✅ |
| Hired | ✅ | ✅ | ✅ | ✅ |
| Rejected | ✅ | ✅ | ✅ | ⚠️ |

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
