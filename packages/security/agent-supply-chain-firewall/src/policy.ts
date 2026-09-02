import { sha256 } from './canonical.js'
import type { Admission, Capability, Finding } from './contracts.js'

export interface Policy {
  readonly denyAt: Finding['severity']
  readonly quarantineAt: Finding['severity']
  readonly quarantineCapabilityExpansion: boolean
}

export const DEFAULT_POLICY: Policy = {
  denyAt: 'critical',
  quarantineAt: 'high',
  quarantineCapabilityExpansion: true,
}

const WEIGHT: Readonly<Record<Finding['severity'], number>> = {
  info: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
}

export function capabilityDelta(
  current: readonly Capability[],
  previous: readonly Capability[],
): Capability[] {
  const known = new Set(previous)
  return current.filter((capability) => !known.has(capability))
}

export function decideAdmission(input: {
  readonly digest: string
  readonly findings: readonly Finding[]
  readonly delta: readonly Capability[]
  readonly policy?: Policy
}): Admission {
  const policy = input.policy ?? DEFAULT_POLICY
  const highest = input.findings.reduce(
    (current, finding) => Math.max(current, WEIGHT[finding.severity]),
    0,
  )
  const decision = highest >= WEIGHT[policy.denyAt]
    ? 'deny'
    : highest >= WEIGHT[policy.quarantineAt]
      || (policy.quarantineCapabilityExpansion && input.delta.length > 0)
      ? 'quarantine'
      : 'admit'

  return {
    digest: input.digest,
    decision,
    capabilityDelta: [...input.delta],
    findings: [...input.findings],
    policyHash: sha256(JSON.stringify(policy)),
  }
}
