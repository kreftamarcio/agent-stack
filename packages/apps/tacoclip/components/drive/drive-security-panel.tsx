import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Shield, Lock, KeyRound, Users, ShieldAlert } from "lucide-react"
import { securitySummaryForUi } from "@/lib/drive/security"

type DriveStatus = {
  connected: boolean
  email: string | null
  emailAllowed?: boolean | null
  scopesOk?: boolean
  scopesMissing?: string[]
  security?: {
    mode: "full" | "minimal"
    gmailEnabled: boolean
    domainLock: boolean
    allowedDomains: string[]
    strictMode?: boolean
    failClosed?: boolean
    allowedEmailsCount?: number
    membersCanSync?: boolean
  }
}

export function DriveSecurityPanel({ status }: { status: DriveStatus }) {
  const summary = securitySummaryForUi()
  const mode = status.security?.mode ?? summary.mode
  const strict =
    status.security?.strictMode ?? summary.strictMode ?? true
  const domainLock =
    status.security?.domainLock ??
    (summary.allowedEmailsCount > 0 || summary.allowedDomains.length > 0)

  return (
    <Card className="rounded-[4px] border-primary/40 shadow-none">
      <CardHeader className="border-b border-border py-3">
        <CardTitle className="flex items-center gap-2 text-[13px] font-medium">
          <Shield className="size-4 text-primary" aria-hidden />
          Proteção máxima — Drive TACO
          {strict && (
            <Badge className="rounded-[2px] bg-primary font-mono text-[10px] text-black hover:bg-primary">
              STRICT
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-3 text-[12px]">
        <ul className="space-y-2">
          <li className="flex items-start gap-2">
            <ShieldAlert className="size-4 mt-0.5 shrink-0 text-primary" />
            <span>
              <strong>Fail closed:</strong> só e-mails na allowlist podem
              conectar. Conta fora da lista é{" "}
              <strong>revogada e desconectada</strong> automaticamente.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Lock className="size-4 mt-0.5 shrink-0 text-muted-foreground" />
            <span>
              <strong>Tokens cifrados</strong> (AES-GCM) por organização — nunca
              enviados ao browser. Refresh revogado ao desconectar.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Users className="size-4 mt-0.5 shrink-0 text-muted-foreground" />
            <span>
              <strong>RBAC estrito:</strong> conectar, desconectar e sincronizar
              = <Badge variant="outline">admin/owner</Badge> apenas. Members{" "}
              <strong>não</strong> acessam o token do Drive.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <KeyRound className="size-4 mt-0.5 shrink-0 text-muted-foreground" />
            <span>
              <strong>Escopos:</strong> modo{" "}
              <Badge variant={mode === "full" ? "destructive" : "secondary"}>
                {mode}
              </Badge>
              {mode === "minimal"
                ? " — readonly + file (sem drive full)"
                : " — drive completo (evite em produção)"}
              . Gmail API:{" "}
              {summary.gmailEnabled ? "ligada" : "desligada"}.
            </span>
          </li>
        </ul>

        <div className="space-y-1 rounded-[4px] border border-border bg-muted px-3 py-2 font-mono text-[11px]">
          <p>
            <span className="text-muted-foreground">Conta:</span>{" "}
            {status.connected ? status.email ?? "—" : "nenhuma"}
            {status.connected && status.emailAllowed === false && (
              <Badge variant="destructive" className="ml-2">
                não autorizada
              </Badge>
            )}
          </p>
          <p>
            <span className="text-muted-foreground">Allowlist e-mails:</span>{" "}
            {summary.allowedEmails.join(", ") || "(default TACO)"}
          </p>
          <p>
            <span className="text-muted-foreground">Lock domínio:</span>{" "}
            {domainLock
              ? `ON (${(status.security?.allowedDomains ?? summary.allowedDomains).join(", ") || "lista e-mail"})`
              : "OFF"}
          </p>
          <p>
            <span className="text-muted-foreground">Escopos OK:</span>{" "}
            {status.connected
              ? status.scopesOk
                ? "sim"
                : `não — ${(status.scopesMissing ?? []).join(", ") || "?"}`
              : "—"}
          </p>
          <p>
            <span className="text-muted-foreground">Strict / fail-closed:</span>{" "}
            {strict ? "ON" : "OFF"}
          </p>
        </div>

        <p className="text-xs text-muted-foreground">
          Agentes usam apenas{" "}
          <code>getValidAccessToken(organizationId)</code> no servidor.
          Isolamento multi-tenant por org. Cadastro do app limitado a 2 contas.
        </p>
      </CardContent>
    </Card>
  )
}
