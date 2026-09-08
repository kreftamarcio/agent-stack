import type { Metadata } from "next"
import { InstagramCommentsPanel } from "@/components/social/instagram-comments-panel"

export const metadata: Metadata = {
  title: "Social | TACOCLIP",
}

export default function SocialPage() {
  return (
    <div className="space-y-4">
      <div>
        <p className="mc-panel-meta mb-1">Intel</p>
        <h1 className="text-[22px] font-medium tracking-tight text-foreground">
          Social · Instagram
        </h1>
        <p className="mt-0.5 text-[12px] text-muted-foreground">
          Comentários reais via RapidAPI (instagram-scraper-ai1). Cole o{" "}
          <code className="font-mono text-[11px] text-primary">media_id</code>{" "}
          numérico do post.
        </p>
      </div>
      <InstagramCommentsPanel />
      <p className="font-mono text-[11px] text-muted-foreground">
        Exemplo testado: <code className="text-primary">3410747375005229467</code>{" "}
        — já validado com a key do app tacoclip.
      </p>
    </div>
  )
}
