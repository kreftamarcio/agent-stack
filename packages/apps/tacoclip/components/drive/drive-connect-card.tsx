"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { disconnectDriveAction, syncDriveAction } from "@/app/actions/drive"
import {
  HardDrive,
  Link2,
  Unlink,
  ExternalLink,
  RefreshCw,
} from "lucide-react"
import type { DriveSyncReport } from "@/lib/drive/sync"

type Status = {
  configured: boolean
  enabled: boolean
  connected: boolean
  email: string | null
  rootFolderId: string | null
  expiresAt: Date | string | null
  scopes?: string | null
  scopesOk?: boolean
  scopesMissing?: string[]
  security?: {
    mode: "full" | "minimal"
    gmailEnabled: boolean
    domainLock: boolean
    allowedDomains: string[]
  }
}

export function DriveConnectCard({ initial }: { initial: Status }) {
  const router = useRouter()
  const search = useSearchParams()
  const [status, setStatus] = useState(initial)
  const [msg, setMsg] = useState<string | null>(null)
  const [report, setReport] = useState<DriveSyncReport | null>(null)
  const [pending, start] = useTransition()
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    const drive = search.get("drive")
    if (drive === "connected") {
      setStatus((s) => ({ ...s, connected: true }))
      const files = search.get("files")
      const clients = search.get("clients")
      const texts = search.get("texts")
      if (search.get("synced") === "1" && files != null) {
        setMsg(
          `Drive conectado + sync CEO: ${files} arquivos · ${clients ?? 0} clientes · ${texts ?? 0} textos extraídos.`,
        )
        router.replace("/integracoes")
        return
      }
      setMsg("Google Drive conectado. Iniciando extração completa…")
      // autosync se o callback não teve tempo de sync completo
      if (search.get("autosync") === "1" || !search.get("synced")) {
        setSyncing(true)
        start(async () => {
          const r = await syncDriveAction({ extractText: true })
          setSyncing(false)
          if (!r.ok) {
            setMsg(r.error)
          } else {
            setReport(r.data.report)
            setMsg(
              `Sync OK: ${r.data.report.filesUpserted} arquivos · ${r.data.report.clientsCreated} clientes novos · ${r.data.report.textExtracted} textos · ${r.data.report.durationMs}ms`,
            )
          }
          router.replace("/integracoes")
          router.refresh()
        })
      } else {
        router.replace("/integracoes")
      }
    } else if (drive === "error") {
      setMsg(search.get("msg") || "Erro ao conectar Drive.")
    }
  }, [search, router])

  function connect() {
    window.location.href = "/api/drive/auth"
  }

  function disconnect() {
    start(async () => {
      const r = await disconnectDriveAction()
      if (r.ok) {
        setStatus((s) => ({
          ...s,
          connected: false,
          email: null,
          rootFolderId: null,
        }))
        setMsg("Drive desconectado.")
        setReport(null)
        router.refresh()
      } else {
        setMsg(r.error)
      }
    })
  }

  function runSync() {
    setSyncing(true)
    setMsg(null)
    start(async () => {
      const r = await syncDriveAction({ extractText: true })
      setSyncing(false)
      if (!r.ok) {
        setMsg(r.error)
        return
      }
      setReport(r.data.report)
      setMsg(
        `Sync OK: ${r.data.report.filesUpserted} arquivos · ${r.data.report.clientsCreated} clientes novos · ${r.data.report.textExtracted} textos · ${r.data.report.durationMs}ms`,
      )
      router.refresh()
    })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1">
          <CardTitle className="text-base flex items-center gap-2">
            <HardDrive className="size-4" aria-hidden />
            Google Drive
          </CardTitle>
          <CardDescription>
            Fonte da verdade dos arquivos TACO (Gmail/Google). Tokens cifrados,
            só admin conecta. CRM guarda metadados; agentes leem via org isolada.
            Estrutura: TACOCLIP / Clientes / {"{cliente}"} / Projetos.
          </CardDescription>
        </div>
        <Badge variant={status.connected ? "default" : "outline"}>
          {status.connected ? "Conectado" : "Desconectado"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {!status.configured && !status.connected && (
          <div className="space-y-2 rounded-[4px] border border-primary/40 bg-accent p-3 text-[12px] text-foreground">
            <p className="font-medium text-primary">
              Credenciais Google ausentes neste ambiente
            </p>
            <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed">
              <li>
                Abra{" "}
                <a
                  className="underline"
                  href="https://console.cloud.google.com/apis/credentials"
                  target="_blank"
                  rel="noreferrer"
                >
                  Google Cloud → Credentials
                </a>
              </li>
              <li>
                Ative a{" "}
                <a
                  className="underline"
                  href="https://console.cloud.google.com/apis/library/drive.googleapis.com"
                  target="_blank"
                  rel="noreferrer"
                >
                  Google Drive API
                </a>
              </li>
              <li>
                Crie <strong>ID do cliente OAuth</strong> (tipo Web)
              </li>
              <li>
                Redirect URI (prod + local):{" "}
                <code className="break-all text-[11px] text-primary">
                  https://tacoclip1.vercel.app/api/drive/callback
                </code>
                {" · "}
                <code className="break-all text-[11px] text-primary">
                  http://127.0.0.1:3000/api/drive/callback
                </code>
              </li>
              <li>
                Defina no Vercel / <code>.env.local</code>:{" "}
                <code>GOOGLE_CLIENT_ID</code>, <code>GOOGLE_CLIENT_SECRET</code>
                , <code>DRIVE_ENABLED=true</code>,{" "}
                <code>DRIVE_ALLOWED_EMAILS=tacoassessoria@gmail.com</code>
              </li>
              <li>Redeploy (env de produção só vale após deploy Ready)</li>
            </ol>
          </div>
        )}

        {status.connected && !status.configured && (
          <p
            className="rounded-[4px] border border-border bg-muted px-3 py-2 text-[12px] text-muted-foreground"
            role="status"
          >
            Conta conectada no banco, mas OAuth não está disponível neste
            ambiente (GOOGLE_CLIENT_ID/SECRET). Após redeploy com env, use
            Sincronizar ou reconecte.
          </p>
        )}

        {status.configured && !status.enabled && (
          <p
            className="rounded-[4px] border border-border bg-muted px-3 py-2 text-[12px] text-muted-foreground"
            role="status"
          >
            OAuth OK, mas Drive está desligado. Defina{" "}
            <code className="text-primary">DRIVE_ENABLED=true</code> no Vercel
            Env e faça redeploy.
          </p>
        )}

        {status.connected && (
          <dl className="grid gap-1 text-sm">
            <div className="flex gap-2">
              <dt className="text-muted-foreground w-28">Conta</dt>
              <dd>{status.email ?? "—"}</dd>
            </div>
            {status.rootFolderId && (
              <div className="flex gap-2 items-center">
                <dt className="text-muted-foreground w-28">Pasta root</dt>
                <dd className="flex items-center gap-2">
                  <code className="text-xs">{status.rootFolderId}</code>
                  <a
                    href={`https://drive.google.com/drive/folders/${status.rootFolderId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary inline-flex items-center gap-1 text-xs"
                  >
                    Abrir <ExternalLink className="size-3" />
                  </a>
                </dd>
              </div>
            )}
          </dl>
        )}

        {msg && (
          <p
            className={
              /^(Sync OK|Drive conectado|sucesso|OK)/i.test(msg) ||
              msg.includes("sucesso") ||
              msg.includes("Sync OK") ||
              msg.includes("arquivos ·")
                ? "text-sm rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-emerald-200"
                : "text-sm rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-destructive"
            }
            role="status"
          >
            {msg}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {!status.connected ? (
            <Button
              onClick={connect}
              disabled={!status.configured || pending}
              className="gap-2"
            >
              <Link2 className="size-4" aria-hidden />
              Conectar Google Drive
            </Button>
          ) : (
            <>
              <Button
                onClick={runSync}
                disabled={pending || syncing}
                className="gap-2"
              >
                <RefreshCw
                  className={`size-4 ${syncing ? "animate-spin" : ""}`}
                  aria-hidden
                />
                {syncing
                  ? "Extraindo Drive…"
                  : "Sincronizar & extrair tudo"}
              </Button>
              <Button
                variant="outline"
                onClick={disconnect}
                disabled={pending || syncing}
                className="gap-2 bg-transparent"
              >
                <Unlink className="size-4" aria-hidden />
                Desconectar
              </Button>
            </>
          )}
        </div>

        {report && (
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs border-t border-border pt-3">
            <div>
              <dt className="text-muted-foreground">Vistos</dt>
              <dd className="font-medium">{report.filesSeen}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Indexados</dt>
              <dd className="font-medium">{report.filesUpserted}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Pastas</dt>
              <dd className="font-medium">{report.folders}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Textos</dt>
              <dd className="font-medium">{report.textExtracted}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Clientes novos</dt>
              <dd className="font-medium">{report.clientsCreated}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Erros</dt>
              <dd className="font-medium">{report.errors.length}</dd>
            </div>
          </dl>
        )}
      </CardContent>
    </Card>
  )
}
