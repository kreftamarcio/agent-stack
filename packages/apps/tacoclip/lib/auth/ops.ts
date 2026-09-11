/**
 * Autorização operacional compartilhada para endpoints protegidos.
 * Aceita: Bearer CRON_SECRET1 (alias — produção migrou a env sem remover
 * a antiga), Bearer CRON_SECRET (cron Vercel/externo) OU Bearer
 * OPS_TASK_SECRET (operações administrativas automatizadas).
 * Nunca loga os valores.
 */
function opsSecrets(): string[] {
  return [process.env.CRON_SECRET1, process.env.CRON_SECRET, process.env.OPS_TASK_SECRET]
    .map((v) => v?.trim())
    .filter((v): v is string => Boolean(v))
}

export function isOpsAuthorized(req: Request): boolean {
  const header = req.headers.get("authorization")
  if (!header) return false
  return opsSecrets().some((secret) => header === `Bearer ${secret}`)
}

/** Algum segredo operacional está configurado no ambiente? (diagnóstico /api/health). */
export function hasOpsSecret(): boolean {
  return opsSecrets().length > 0
}
