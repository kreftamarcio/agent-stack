import type { Metadata } from "next"
import { createPressContactFromForm, getPressContacts } from "@/app/actions/communication"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export const metadata: Metadata = { title: "Jornalistas | TACOCLIP" }

export default async function JournalistsPage() {
  const contacts = await getPressContacts()
  return (
    <div className="space-y-4">
      <div>
        <p className="mc-panel-meta mb-1">CRM de imprensa</p>
        <h1 className="text-[22px] font-medium tracking-tight text-foreground">Jornalistas & Públicos</h1>
        <p className="mt-0.5 text-[12px] text-muted-foreground">Base global e privada de contatos, veículos, editorias e listas segmentadas.</p>
      </div>

      <Card className="rounded-[4px] border-border bg-card shadow-none">
        <CardHeader className="border-b border-border pb-3"><CardTitle className="text-[13px] font-medium">Novo contato de imprensa</CardTitle></CardHeader>
        <CardContent className="pt-4">
          <form action={createPressContactFromForm} className="grid gap-3 md:grid-cols-3">
            <Field name="name" label="Nome" placeholder="Ex.: Maria Souza" />
            <Field name="email" label="E-mail" placeholder="maria@veiculo.com.br" />
            <Field name="mediaOutlet" label="Veículo" placeholder="Ex.: NSC Total" />
            <Field name="jobTitle" label="Cargo/editoria" placeholder="Repórter de economia" />
            <Field name="location" label="Praça" placeholder="Florianópolis / SC" />
            <Field name="tags" label="Tags" placeholder="Tier1, Economia, SC" />
            <div className="space-y-1.5">
              <Label htmlFor="mediumType">Tipo de mídia</Label>
              <select id="mediumType" name="mediumType" className="h-10 rounded-[4px] border border-input bg-background px-3 text-sm">
                <option value="web">Web</option><option value="tv">TV</option><option value="radio">Rádio</option><option value="print">Impresso</option><option value="social">Social</option>
              </select>
            </div>
            <Button className="self-end rounded-[4px] md:col-span-2">Salvar contato</Button>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-[4px] border-border bg-card shadow-none">
        <CardHeader className="border-b border-border pb-3"><CardTitle className="text-[13px] font-medium">Contatos cadastrados ({contacts.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {contacts.length === 0 ? <Empty text="Nenhum contato ainda. Cadastre jornalistas reais da sua operação." /> : (
            <div className="divide-y divide-border">
              {contacts.map((c) => (
                <div key={c.id} className="grid gap-2 p-4 md:grid-cols-[1.4fr_1fr_1fr]">
                  <div><p className="text-[13px] font-medium">{c.name}</p><p className="text-[11px] text-muted-foreground">{c.email || "sem e-mail"}</p></div>
                  <div><p className="text-[12px]">{c.mediaOutlet}</p><p className="text-[11px] text-muted-foreground">{c.jobTitle || c.mediumType}</p></div>
                  <div className="flex flex-wrap gap-1">{(c.tags as string[]).map((tag) => <Badge key={tag} variant="outline" className="text-[10px]">{tag}</Badge>)}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function Field({ name, label, placeholder }: { name: string; label: string; placeholder: string }) {
  return <div className="space-y-1.5"><Label htmlFor={name}>{label}</Label><Input id={name} name={name} placeholder={placeholder} /></div>
}
function Empty({ text }: { text: string }) { return <p className="p-6 text-center text-[12px] text-muted-foreground">{text}</p> }
