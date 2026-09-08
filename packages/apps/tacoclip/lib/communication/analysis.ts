import { editorialQuality } from "@/lib/ingest/editorial-quality"

export type ReputationAnalysis = {
  sentiment: "positive" | "neutral" | "negative"
  sentimentScore: number
  estimatedAveBrl: number
  summary: string
  editorialQuality: number
  qualityReasons: string[]
}

const POS = /\b(crescimento|avan[cç]o|sucesso|aprovad|recorde|inaugur|expans[aã]o|premia|lideran[cç]a)\b/i
const NEG = /\b(crise|den[uú]ncia|corrup[cç][aã]o|queda|preju[ií]zo|falha|viol[eê]ncia|protesto|investiga[cç][aã]o)\b/i

function mediumMultiplier(mediumType: string) {
  switch (mediumType) {
    case "tv":
      return 2.4
    case "radio":
      return 1.4
    case "print":
      return 1.8
    case "social":
      return 0.6
    default:
      return 1
  }
}

export function estimateAveBrl(input: {
  title: string
  content?: string | null
  mediaOutlet: string
  mediumType?: string | null
  publishedAt?: Date | string | null
}) {
  const quality = editorialQuality({
    title: input.title,
    snippet: input.content,
    domain: input.mediaOutlet,
    publishedAt: input.publishedAt,
  })
  const base = 450
  return Math.round(base * mediumMultiplier(input.mediumType ?? "web") * (1 + quality.score / 45))
}

export function analyzeClippingArticle(input: {
  title: string
  content?: string | null
  mediaOutlet: string
  mediumType?: string | null
  publishedAt?: Date | string | null
}): ReputationAnalysis {
  const text = `${input.title} ${input.content ?? ""}`
  let sentiment: ReputationAnalysis["sentiment"] = "neutral"
  let sentimentScore = 0
  if (POS.test(text) && !NEG.test(text)) {
    sentiment = "positive"
    sentimentScore = 0.45
  } else if (NEG.test(text) && !POS.test(text)) {
    sentiment = "negative"
    sentimentScore = -0.55
  }

  const quality = editorialQuality({
    title: input.title,
    snippet: input.content,
    domain: input.mediaOutlet,
    publishedAt: input.publishedAt,
  })
  const summary = (input.content || input.title).replace(/\s+/g, " ").trim().slice(0, 220)

  return {
    sentiment,
    sentimentScore,
    estimatedAveBrl: estimateAveBrl(input),
    summary,
    editorialQuality: quality.score,
    qualityReasons: quality.reasons,
  }
}
