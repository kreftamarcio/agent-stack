import type { Metadata } from "next"
import { IntelligenceChat } from "@/components/intelligence-chat"

export const metadata: Metadata = {
  title: "Inteligência | TACOCLIP",
}

export default function IntelligencePage() {
  return <IntelligenceChat />
}
