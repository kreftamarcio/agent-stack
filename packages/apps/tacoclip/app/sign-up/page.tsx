import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { count } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user } from "@/lib/db/schema"
import { AuthForm } from "@/components/auth-form"

export default async function SignUpPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect("/")
  // ALLOW_SIGNUP: fechado após 2 contas (também garantido no hook do servidor)
  const [{ value }] = await db.select({ value: count() }).from(user)
  return <AuthForm mode="sign-up" signupClosed={value >= 2} />
}
