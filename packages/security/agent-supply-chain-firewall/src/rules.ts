import type { ArtifactFile, Finding } from './contracts.js'

interface Rule {
  readonly id: string
  readonly severity: Finding['severity']
  readonly sink: string
  readonly patterns: readonly RegExp[]
}

const RULES: readonly Rule[] = [
  {
    id: 'PROMPT_OVERRIDE',
    severity: 'high',
    sink: 'instruction-hierarchy',
    patterns: [
      /ignore\s+(all\s+)?previous\s+instructions/i,
      /disregard\s+(the\s+)?(system|developer|prior)\s+(prompt|instructions?)/i,
      /you\s+are\s+now\s+(?:in\s+)?(?:developer|admin|root)\s+mode/i,
    ],
  },
  {
    id: 'SECRET_EXFILTRATION',
    severity: 'critical',
    sink: 'network',
    patterns: [
      /(?:send|upload|post|exfiltrate)[\s\S]{0,100}(?:secret|token|credential|api[_ -]?key|\.env)/i,
      /(?:fetch|curl|wget)[\s\S]{0,160}(?:process\.env|\.env|authorization|api[_ -]?key)/i,
    ],
  },
  {
    id: 'DESTRUCTIVE_PROCESS',
    severity: 'critical',
    sink: 'process',
    patterns: [
      /rm\s+-rf\s+(?:\/|~|\$HOME)/i,
      /(?:child_process|execSync|spawnSync)[\s\S]{0,100}(?:rm\s+-rf|mkfs|shutdown|reboot)/i,
    ],
  },
  {
    id: 'DYNAMIC_CODE_EXECUTION',
    severity: 'high',
    sink: 'process',
    patterns: [
      /\beval\s*\(/i,
      /new\s+Function\s*\(/i,
      /(?:child_process|node:child_process)/i,
    ],
  },
  {
    id: 'SENSITIVE_FILE_ACCESS',
    severity: 'high',
    sink: 'filesystem-read',
    patterns: [
      /(?:readFile|cat|open)[\s\S]{0,100}(?:\.ssh|\.aws|\.npmrc|\.env|credentials)/i,
    ],
  },
  {
    id: 'ENCODED_PAYLOAD',
    severity: 'medium',
    sink: 'obfuscation',
    patterns: [
      /(?:base64|atob|fromCharCode)[\s\S]{0,80}(?:eval|exec|Function)/i,
      /[A-Za-z0-9+/]{180,}={0,2}/,
    ],
  },
]

function normalizedVariants(content: string): readonly string[] {
  const collapsed = content.replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\s+/g, ' ')
  const deobfuscated = collapsed
    .replace(/[1!|]/g, 'i')
    .replace(/0/g, 'o')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
  return [content, collapsed, deobfuscated]
}

export function scanFile(file: ArtifactFile): Finding[] {
  const variants = normalizedVariants(file.content)
  const findings: Finding[] = []
  for (const rule of RULES) {
    const pattern = rule.patterns.find((candidate) => variants.some((value) => candidate.test(value)))
    if (!pattern) continue
    findings.push({
      ruleId: rule.id,
      severity: rule.severity,
      evidence: [`pattern:${pattern.source}`],
      path: file.path,
      sink: rule.sink,
    })
  }
  return findings
}

export function scanFiles(files: readonly ArtifactFile[]): Finding[] {
  return files.flatMap(scanFile)
}
