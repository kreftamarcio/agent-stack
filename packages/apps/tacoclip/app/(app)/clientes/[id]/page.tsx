import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { and, desc, eq, isNull } from "drizzle-orm"
import { requireOrg } from "@/lib/org/session"
import { getClient } from "@/lib/clients/service"
import { db } from "@/lib/db"
import { activityLog, agencyProjects } from "@/lib/db/schema"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { EnsureFolderButton } from "@/components/drive/ensure-folder-button"
import { formatDateTimeSC } from "@/lib/timezone"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Cliente | TACOCLIP" }
}

export default async function ClienteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const ctx = await requireOrg()
  const client = await getClient(ctx.organizationId, id)
  if (!client) notFound()

  const clientProjects = await db
    .select()
    .from(agencyProjects)
    .where(
      and(
        eq(agencyProjects.clientId, client.id),
        eq(agencyProjects.organizationId, ctx.organizationId),
        isNull(agencyProjects.deletedAt),
      ),
    )

  const timeline = await db
    .select()
    .from(activityLog)
    .where(
      and(
        eq(activityLog.organizationId, ctx.organizationId),
        eq(activityLog.entityId, client.id),
      ),
    )
    .orderBy(desc(activityLog.createdAt))
    .limit(20)

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/clientes"
          className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:text-primary"
        >
          ← Clientes
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h1 className="text-[22px] font-medium tracking-tight text-foreground">
            {client.name}
          </h1>
          <Badge variant="secondary">{client.status}</Badge>
        </div>
        <p className="mt-0.5 text-[12px] text-muted-foreground">
          {client.company ?? "Sem empresa"}
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <Card className="rounded-[4px] border-border shadow-none">
          <CardHeader className="border-b border-border py-3">
            <CardTitle className="text-[13px] font-medium">Contato</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-3 text-[13px]">
            <p>
              <span className="text-muted-foreground">E-mail:</span>{" "}
              <span className="text-foreground">{client.email ?? "—"}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Telefone:</span>{" "}
              <span className="text-foreground">{client.phone ?? "—"}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Site:</span>{" "}
              <span className="text-foreground">{client.website ?? "—"}</span>
            </p>
            <div className="space-y-1">
              <span className="text-muted-foreground">Drive:</span>
              <EnsureFolderButton
                kind="client"
                clientId={client.id}
                clientName={client.name}
                folderId={client.driveFolderId}
              />
            </div>
            {client.notes && (
              <p className="border-t border-border pt-2 text-muted-foreground">
                {client.notes}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-[4px] border-border shadow-none">
          <CardHeader className="border-b border-border py-3">
            <CardTitle className="text-[13px] font-medium">Projetos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-3">
            {clientProjects.map((p) => (
              <Link
                key={p.id}
                href={`/projetos/${p.id}`}
                className="block rounded-[4px] border border-border bg-muted px-3 py-2 text-[13px] text-foreground hover:border-primary/50"
              >
                {p.name}
              </Link>
            ))}
            {!clientProjects.length && (
              <p className="text-[12px] text-muted-foreground">Nenhum projeto.</p>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-[4px] border-border shadow-none">
          <CardHeader className="border-b border-border py-3">
            <CardTitle className="text-[13px] font-medium">Timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-3">
            {timeline.map((a) => (
              <div key={a.id} className="border-b border-border pb-2 last:border-0">
                <p className="text-[12px] text-foreground">{a.summary}</p>
                <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                  {a.createdAt
                    ? formatDateTimeSC(a.createdAt)
                    : "—"}
                </p>
              </div>
            ))}
            {!timeline.length && (
              <p className="text-[12px] text-muted-foreground">Sem eventos.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
