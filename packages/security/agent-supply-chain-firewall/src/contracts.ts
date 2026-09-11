import { z } from 'zod'

export const CapabilitySchema = z.enum([
  'network',
  'filesystem-read',
  'filesystem-write',
  'process',
  'secrets',
  'browser',
  'mcp-tool',
  'user-message',
])

export const ArtifactSchema = z.object({
  kind: z.enum(['skill', 'mcp-server', 'prompt-bundle', 'package', 'manifest']),
  name: z.string().min(1),
  version: z.string().min(1),
  digest: z.string().min(1),
  source: z.string().min(1),
  signer: z.string().optional(),
  requestedCapabilities: z.array(CapabilitySchema),
})

export const ArtifactFileSchema = z.object({
  path: z.string().min(1),
  content: z.string(),
})

export const ScanInputSchema = z.object({
  artifact: ArtifactSchema,
  files: z.array(ArtifactFileSchema).min(1),
  previousCapabilities: z.array(CapabilitySchema).default([]),
})

export const FindingSchema = z.object({
  ruleId: z.string(),
  severity: z.enum(['info', 'low', 'medium', 'high', 'critical']),
  evidence: z.array(z.string()),
  path: z.string().optional(),
  sink: z.string().optional(),
})

export const AdmissionSchema = z.object({
  digest: z.string(),
  decision: z.enum(['admit', 'quarantine', 'deny']),
  capabilityDelta: z.array(CapabilitySchema),
  findings: z.array(FindingSchema),
  policyHash: z.string(),
})

export type Capability = z.infer<typeof CapabilitySchema>
export type Artifact = z.infer<typeof ArtifactSchema>
export type ArtifactFile = z.infer<typeof ArtifactFileSchema>
export type ScanInput = z.infer<typeof ScanInputSchema>
export type Finding = z.infer<typeof FindingSchema>
export type Admission = z.infer<typeof AdmissionSchema>
