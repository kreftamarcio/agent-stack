import { headers } from "next/headers"
import { auth } from "@/lib/auth"

// Neon não tem RLS: toda query de dado de usuário DEVE filtrar pelo userId
// retornado aqui. Clippings são compartilhados, mas exigem sessão válida.
export async function getUserId(): Promise<string> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error("Não autorizado")
  return session.user.id
}
