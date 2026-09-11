import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { AppShell } from "@/components/app-shell"
import { CommandPalette } from "@/components/command-palette"
import { Suspense } from "react"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  return (
    <>
      <AppShell>{children}</AppShell>
      <Suspense fallback={null}>
        <CommandPalette />
      </Suspense>
    </>
  )
}
