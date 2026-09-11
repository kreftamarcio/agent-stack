import { digestFiles } from './canonical.js'
import { ScanInputSchema, type Admission, type ScanInput } from './contracts.js'
import { capabilityDelta, decideAdmission, type Policy } from './policy.js'
import { scanFiles } from './rules.js'

export class DigestMismatchError extends Error {
  readonly code = 'DIGEST_MISMATCH'

  constructor(readonly declared: string, readonly actual: string) {
    super(`Declared digest ${declared} does not match content digest ${actual}`)
    this.name = 'DigestMismatchError'
  }
}

export function inspectArtifact(rawInput: unknown, policy?: Policy): Admission {
  const input: ScanInput = ScanInputSchema.parse(rawInput)
  const actualDigest = digestFiles(input.files)
  if (input.artifact.digest !== actualDigest) {
    throw new DigestMismatchError(input.artifact.digest, actualDigest)
  }
  const findings = scanFiles(input.files)
  const delta = capabilityDelta(
    input.artifact.requestedCapabilities,
    input.previousCapabilities,
  )
  return decideAdmission({
    digest: actualDigest,
    findings,
    delta,
    ...(policy ? { policy } : {}),
  })
}
