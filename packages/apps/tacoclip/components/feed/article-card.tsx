import type { FeedArticle } from "@/app/actions/feed"
import { Badge } from "@/components/ui/badge"
import { vehicleKind, formatDate, REGION_LABELS } from "@/lib/labels"
import { ExternalLink, Star, Radio, Tv, Globe, Video, MessageSquare, PenLine, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

/** Destaca os termos da busca no texto do card */
function Highlight({ text, query }: { text: string; query?: string }) {
  if (!query?.trim()) return <>{text}</>
  const terms = query.trim().split(/\s+/).filter(Boolean)
  const pattern = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi")
  const parts = text.split(pattern)
  return (
    <>
      {parts.map((part, i) =>
        pattern.test(part) ? (
          <mark key={i} className="rounded-sm bg-primary/20 text-foreground px-0.5">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  )
}

const SENTIMENT_STYLES: Record<string, string> = {
  positivo: "bg-accent text-primary border-primary/40",
  neutro: "bg-muted text-muted-foreground border-border",
  negativo: "bg-muted text-foreground border-border",
}

// Borda lateral por sentimento — leitura visual instantânea do clima da matéria
const SENTIMENT_BORDER: Record<string, string> = {
  positivo: "border-l-primary",
  negativo: "border-l-foreground/40",
}

const KIND_ICONS: Record<string, typeof Globe> = {
  "Rádio": Radio,
  TV: Tv,
  Portal: Globe,
  YouTube: Video,
  Bluesky: MessageSquare,
  Colunista: PenLine,
}

function isRecent(publishedAt: string | null): boolean {
  if (!publishedAt) return false
  return Date.now() - new Date(publishedAt).getTime() < 2 * 60 * 60 * 1000
}

export function ArticleCard({ article, query }: { article: FeedArticle; query?: string }) {
  const isHighlight = (article.relevance ?? 0) >= 7
  const kind = vehicleKind({
    type: article.sourceType,
    name: article.sourceName,
    isColumnist: article.isColumnist,
  })
  const KindIcon = KIND_ICONS[kind] ?? Globe
  const recent = isRecent(article.publishedAt)

  return (
    <article
      className={cn(
        "rounded-[4px] border border-l-[3px] bg-card p-3.5 transition-colors hover:bg-muted/60",
        isHighlight ? "border-primary/50" : "border-border",
        SENTIMENT_BORDER[article.sentiment ?? ""] ?? "border-l-border",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Badge variant="outline" className="gap-1 border-border text-muted-foreground">
          <KindIcon className="size-3" aria-hidden="true" />
          {kind}
        </Badge>
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(article.domain)}&sz=32`}
          alt=""
          width={14}
          height={14}
          className="rounded-sm"
          loading="lazy"
        />
        <span className="font-medium text-foreground">{article.sourceName}</span>
        <span className="text-muted-foreground">
          {REGION_LABELS[article.sourceRegion] ?? article.sourceRegion}
        </span>
        <span className="text-muted-foreground">·</span>
        <time className="text-muted-foreground">{formatDate(article.publishedAt)}</time>
        {recent && (
          <Badge className="gap-1 bg-primary text-primary-foreground hover:bg-primary">
            <Zap className="size-3" aria-hidden="true" />
            Recente
          </Badge>
        )}
        {isHighlight && (
          <Badge className="gap-1 bg-primary/15 text-primary hover:bg-primary/15">
            <Star className="size-3" aria-hidden="true" />
            Destaque
          </Badge>
        )}
      </div>

      <h2 className="mt-2 text-[15px] font-medium leading-snug text-foreground text-pretty">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-primary hover:underline"
        >
          <Highlight text={article.title} query={query} />
          <ExternalLink
            className="ml-1.5 inline size-3.5 text-muted-foreground"
            aria-hidden="true"
          />
        </a>
      </h2>

      {article.summary ? (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">
          <Highlight text={article.summary} query={query} />
        </p>
      ) : article.snippet ? (
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground text-pretty">
          <Highlight text={article.snippet} query={query} />
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {article.sentiment && (
          <Badge
            variant="outline"
            className={cn("capitalize", SENTIMENT_STYLES[article.sentiment])}
          >
            {article.sentiment}
            {article.sentimentScore != null &&
              ` (${article.sentimentScore.toFixed(2)})`}
          </Badge>
        )}
        {article.category && (
          <Badge variant="outline" className="border-border text-muted-foreground">
            {article.category}
          </Badge>
        )}
        {article.relevance != null && (
          <Badge variant="outline" className="border-border text-muted-foreground">
            Relevância {article.relevance}/10
          </Badge>
        )}
        {article.analysisStatus === "pending_analysis" && (
          <Badge variant="outline" className="border-dashed border-border text-muted-foreground">
            Aguardando análise
          </Badge>
        )}
      </div>

      {(article.people.length > 0 ||
        article.organizations.length > 0 ||
        article.cities.length > 0 ||
        article.crossCitations.length > 0) && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {article.people.length > 0 && (
            <span>
              <span className="font-medium text-foreground">Pessoas:</span>{" "}
              {article.people.join(", ")}
            </span>
          )}
          {article.organizations.length > 0 && (
            <span>
              <span className="font-medium text-foreground">Organizações:</span>{" "}
              {article.organizations.join(", ")}
            </span>
          )}
          {article.cities.length > 0 && (
            <span>
              <span className="font-medium text-foreground">Cidades:</span>{" "}
              {article.cities.join(", ")}
            </span>
          )}
          {article.crossCitations.length > 0 && (
            <span>
              <span className="font-medium text-primary">Citações cruzadas:</span>{" "}
              {article.crossCitations.join(", ")}
            </span>
          )}
        </div>
      )}
    </article>
  )
}
