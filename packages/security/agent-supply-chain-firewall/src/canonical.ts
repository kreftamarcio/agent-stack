import { createHash } from 'node:crypto'
import type { ArtifactFile } from './contracts.js'

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

export function canonicalizeFiles(files: readonly ArtifactFile[]): string {
  return [...files]
    .sort((left, right) => left.path.localeCompare(right.path))
    .map((file) => `${file.path.length}:${file.path}${file.content.length}:${file.content}`)
    .join('')
}

export function digestFiles(files: readonly ArtifactFile[]): string {
  return sha256(canonicalizeFiles(files))
}
