import type { Metadata } from "next"
import { getCommunicationDashboard } from "@/app/actions/communication"
import { Clipping360Dashboard } from "@/components/communication/clipping360-dashboard"

export const metadata: Metadata = {
  title: "Comunicação 360 | TACOCLIP",
}

export default async function CommunicationPage() {
  const data = await getCommunicationDashboard()
  return <Clipping360Dashboard data={data} />
}
