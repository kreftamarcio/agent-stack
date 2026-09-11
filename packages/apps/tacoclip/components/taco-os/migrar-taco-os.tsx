/**
 * Botão de migração do TACO OS — Server Action.
 *
 * POR QUE ESTE COMPONENTE EXISTE:
 * A migração 0008 só podia ser disparada por POST em /api/admin/taco-os.
 * Isso exigia console do navegador (bloqueado pelo aviso "allow pasting" do
 * Chrome) ou terminal com CRON_SECRET. Nenhum dos dois funcionou na prática.
 *
 * Aqui é um <form> HTML puro com Server Action: o clique roda no servidor,
 * sem JavaScript de cliente, sem console, sem terminal. A sessão do usuário
 * já autenticado é usada diretamente.
 *
 * A ação é idempotente (a migração usa IF NOT EXISTS) e transacional
 * (BEGIN/COMMIT/ROLLBACK) — clicar duas vezes não quebra nada, e falha no
 * meio não deixa estado parcial.
 */
import { revalidatePath } from "next/cache"
import { requireOrg } from "@/lib/org/session"
import { pool } from "@/lib/db"
import { MIGRATION_0008 } from "@/lib/clipping-intel/migration-0008"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const TABELAS = [
  "taco_tasks",
  "taco_editorial",
  "taco_production",
  "taco_releases",
  "taco_site_pages",
] as const

async function statusTabelas() {
  const client = await pool.connect()
  try {
    const estado: Record<string, number | null> = {}
    for (const t of TABELAS) {
      try {
        const r = await client.query(`SELECT count(*)::int AS n FROM ${t}`)
        estado[t] = r.rows[0]?.n ?? 0
      } catch {
        estado[t] = null // não existe
      }
    }
    return estado
  } finally {
    client.release()
  }
}

/** Server Action — roda no servidor ao submeter o form. */
async function aplicarMigracao() {
  "use server"
  // Reautentica no servidor: a Server Action é um endpoint próprio.
  await requireOrg()

  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    for (const stmt of MIGRATION_0008) {
      await client.query(stmt)
    }
    await client.query("COMMIT")
  } catch (e) {
    await client.query("ROLLBACK")
    // Erro sobe para a UI do Next em vez de falhar em silêncio.
    throw new Error(
      `Migração revertida: ${e instanceof Error ? e.message.slice(0, 300) : "erro"}`,
    )
  } finally {
    client.release()
  }

  revalidatePath("/configuracoes")
  revalidatePath("/tarefas")
  revalidatePath("/pauta")
  revalidatePath("/imprensa")
  revalidatePath("/producao")
}

export async function MigrarTacoOs() {
  const estado = await statusTabelas()
  const pendentes = Object.entries(estado).filter(([, n]) => n === null)
  const aplicada = pendentes.length === 0

  return (
    <Card className="rounded-[4px] border-border shadow-none">
      <CardHeader className="border-b border-border py-3">
        <CardTitle className="text-[13px] font-medium">
          TACO OS — migração 0008
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-3">
        <div className="space-y-1">
          {TABELAS.map((t) => (
            <div
              key={t}
              className="flex items-center justify-between rounded-[4px] border border-border bg-muted px-3 py-1.5"
            >
              <code className="font-mono text-[11px]">{t}</code>
              {estado[t] === null ? (
                <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
                  não existe
                </span>
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  ok · {estado[t]} registro(s)
                </span>
              )}
            </div>
          ))}
        </div>

        {aplicada ? (
          <p className="text-[12px] text-muted-foreground">
            Migração já aplicada. As telas Tarefas, Pauta &amp; Redes, Imprensa e
            Produção estão prontas para receber dados.
          </p>
        ) : (
          <>
            <p className="text-[12px] text-muted-foreground">
              {pendentes.length} tabela(s) pendente(s). A migração é idempotente e
              roda em transação — se falhar, nada é gravado.
            </p>
            <form action={aplicarMigracao}>
              <button
                type="submit"
                className="rounded-[4px] bg-primary px-4 py-2 text-[13px] font-semibold text-primary-foreground hover:opacity-90"
              >
                Aplicar migração 0008
              </button>
            </form>
          </>
        )}
      </CardContent>
    </Card>
  )
}
