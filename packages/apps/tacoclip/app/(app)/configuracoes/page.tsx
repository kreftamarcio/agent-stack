import type { Metadata } from "next"
import { eq } from "drizzle-orm"
import { requireOrg } from "@/lib/org/session"
import { db } from "@/lib/db"
import { organizations, memberships, user } from "@/lib/db/schema"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MigrarTacoOs } from "@/components/taco-os/migrar-taco-os"
import { TrocarSenha } from "@/components/conta/trocar-senha"
import { TelegramConfig } from "@/components/configuracoes/telegram-config"
import { getTelegramConfigStatus } from "@/lib/tacoclip/telegram-config"

export const metadata: Metadata = {
  title: "Configurações | TACOCLIP",
}

export const dynamic = "force-dynamic"

export default async function ConfiguracoesPage() {
  const ctx = await requireOrg()

  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, ctx.organizationId))
    .limit(1)

  const members = await db
    .select({
      role: memberships.role,
      email: user.email,
      name: user.name,
    })
    .from(memberships)
    .innerJoin(user, eq(memberships.userId, user.id))
    .where(eq(memberships.organizationId, ctx.organizationId))

  const features = org?.settings?.features ?? {}
  const telegramStatus = await getTelegramConfigStatus(ctx.organizationId)

  return (
    <div className="space-y-4">
      <div>
        <p className="mc-panel-meta mb-1">Sistema</p>
        <h1 className="text-[22px] font-medium tracking-tight text-foreground">
          Configurações
        </h1>
        <p className="mt-0.5 max-w-2xl text-[12px] text-muted-foreground">
          Organização, membros e features do produto unificado (clipping + agência).
          Um único deploy no Hobby da Vercel.
        </p>
      </div>

      <MigrarTacoOs />

      <Card className="rounded-[4px] border-border shadow-none">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-[13px] font-medium">
            Telegram — canal de alertas reputacionais
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-3">
          <p className="max-w-2xl text-[12px] text-muted-foreground">
            Bot que entrega os alertas da Seção 29 (crise, denúncia, risco jurídico)
            diretamente no Telegram — 70% do acesso é por smartphone. Configurado
            aqui, o token fica cifrado no banco e o teste roda na hora, sem
            depender de variável de ambiente nem de redeploy na Vercel.
          </p>
          <TelegramConfig status={telegramStatus} />
        </CardContent>
      </Card>

      <Card className="rounded-[4px] border-border shadow-none">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-[13px] font-medium">
            Segurança da conta — trocar senha
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-3">
          <p className="max-w-2xl text-[12px] text-muted-foreground">
            A senha da conta administrativa esteve versionada em texto puro no
            repositório até 30/07/2026. Foi removida dos arquivos, mas{" "}
            <strong className="text-foreground">
              permanece no histórico do Git
            </strong>{" "}
            — quem tiver acesso ao repositório consegue recuperá-la. A troca é
            necessária.
          </p>
          <TrocarSenha />
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        <Card className="rounded-[4px] border-border shadow-none">
          <CardHeader className="border-b border-border py-3">
            <CardTitle className="text-[13px] font-medium">Organização</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-3 text-[13px]">
            <p>
              <span className="text-muted-foreground">Nome:</span>{" "}
              <span className="font-medium text-foreground">{org?.name ?? "—"}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Slug:</span>{" "}
              <code className="rounded-[2px] border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-primary">
                {org?.slug ?? "—"}
              </code>
            </p>
            <p className="flex items-center gap-2">
              <span className="text-muted-foreground">Seu papel:</span>{" "}
              <Badge
                variant="outline"
                className="rounded-[2px] border-border font-mono text-[10px] text-muted-foreground"
              >
                {ctx.role}
              </Badge>
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-[4px] border-border shadow-none">
          <CardHeader className="border-b border-border py-3">
            <CardTitle className="text-[13px] font-medium">Membros</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-3">
            {members.length === 0 ? (
              <p className="text-[12px] text-muted-foreground">
                Nenhum membro listado.
              </p>
            ) : (
              members.map((m) => (
                <div
                  key={m.email}
                  className="flex items-center justify-between rounded-[4px] border border-border bg-muted px-3 py-2 text-[13px]"
                >
                  <div>
                    <p className="font-medium text-foreground">{m.name ?? m.email}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {m.email}
                    </p>
                  </div>
                  <Badge
                    variant="secondary"
                    className="rounded-[2px] border border-border bg-transparent font-mono text-[10px] text-muted-foreground"
                  >
                    {m.role}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[4px] border-border shadow-none">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-[13px] font-medium">
            Features (org.settings)
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 pt-3 text-[13px]">
          {(
            [
              ["drive", "Google Drive"],
              ["email", "E-mail"],
              ["automations", "Automações"],
              ["whatsapp", "WhatsApp"],
            ] as const
          ).map(([key, label]) => (
            <Badge
              key={key}
              variant={features[key] ? "default" : "outline"}
              className="rounded-[2px] font-mono text-[10px]"
            >
              {label}: {features[key] ? "on" : "off"}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <Card className="rounded-[4px] border-border shadow-none">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-[13px] font-medium">
            Produto unificado
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 pt-3 text-[12px] text-muted-foreground">
          <p>
            <strong className="text-foreground">TACOCLIP</strong> é o app único no
            Hobby da Vercel: clipping + CRM de agência (antes em{" "}
            <code className="font-mono text-[11px] text-primary">taco-agency</code>
            ).
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <strong className="text-foreground">Clipping:</strong> feed, busca, fontes,
              inteligência
            </li>
            <li>
              <strong className="text-foreground">Agência:</strong> clientes, pipeline,
              projetos, leads
            </li>
            <li>
              <strong className="text-foreground">Integrações:</strong> Drive, e-mail,
              WhatsApp (feature flags)
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}
