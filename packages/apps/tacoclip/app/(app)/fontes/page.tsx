import type { Metadata } from "next"
import { SourcesView } from "@/components/sources/sources-view"

export const metadata: Metadata = {
  title: "Fontes | TACOCLIP",
}

export default function SourcesPage() {
  return <SourcesView />
}
