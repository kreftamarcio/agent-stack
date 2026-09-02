import { spawn } from 'node:child_process'

export interface ProcessResult { readonly code: number; readonly stdout: string; readonly stderr: string; readonly durationMs: number }

export function runProcess(command: string, args: readonly string[], options?: { cwd?: string; env?: NodeJS.ProcessEnv; input?: string; timeoutMs?: number }): Promise<ProcessResult> {
  return new Promise((resolve, reject) => {
    const started = performance.now()
    const child = spawn(command, [...args], { cwd: options?.cwd, env: { ...process.env, ...options?.env }, stdio: ['pipe', 'pipe', 'pipe'] })
    let stdout = ''; let stderr = ''; let settled = false
    child.stdout.setEncoding('utf8').on('data', (chunk: string) => { stdout += chunk })
    child.stderr.setEncoding('utf8').on('data', (chunk: string) => { stderr += chunk })
    child.on('error', reject)
    const timer = setTimeout(() => { if (!settled) { child.kill('SIGKILL'); reject(new Error(`Process timeout: ${command}`)) } }, options?.timeoutMs ?? 120_000)
    child.on('close', (code) => { settled = true; clearTimeout(timer); resolve({ code: code ?? -1, stdout, stderr, durationMs: performance.now() - started }) })
    if (options?.input !== undefined) child.stdin.end(options.input); else child.stdin.end()
  })
}
