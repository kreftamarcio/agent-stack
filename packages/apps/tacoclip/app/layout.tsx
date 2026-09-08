import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "TACOCLIP — Mission Control · TACO Assessoria",
  description:
    "Clipagem, CRM, Drive e inteligência de mídia. Mission control da TACO Assessoria.",
  generator: "tacoclip",
}

export const viewport: Viewport = {
  // Tema claro institucional da marca TACO (#F7F7F7 é o fundo da logomarca).
  colorScheme: "light",
  themeColor: "#F7F7F7",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`bg-background ${inter.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-svh bg-background font-sans text-foreground antialiased">
        {/* Identidade visual TACO — tema claro institucional por padrão.
            O tema escuro segue disponível via classe .dark em <html>,
            para operação/monitoramento noturno. */}
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
