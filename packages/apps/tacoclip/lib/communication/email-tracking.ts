export function rewriteHtmlForTracking(input: {
  dispatchLogId: string
  htmlContent: string
  trackingDomain: string
}) {
  const base = input.trackingDomain.replace(/\/$/, "")
  const rewrittenHtml = input.htmlContent.replace(
    /href="(https?:\/\/[^"#]+[^\"]*)"/g,
    (_match, originalUrl) => {
      const encodedUrl = encodeURIComponent(originalUrl)
      return `href="${base}/api/track/click/${input.dispatchLogId}?redirect=${encodedUrl}"`
    },
  )
  const trackingPixel = `<img src="${base}/api/track/open/${input.dispatchLogId}" width="1" height="1" style="display:none" alt="" />`
  return `${rewrittenHtml}\n${trackingPixel}`
}

export function safeTrackingRedirect(raw: string | null) {
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== "https:" && url.protocol !== "http:") return null
    return url.toString()
  } catch {
    return null
  }
}
