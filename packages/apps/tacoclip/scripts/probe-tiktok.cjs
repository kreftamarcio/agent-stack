/**
 * Probe tiktok-api-fast-reliable-data-scraper.p.rapidapi.com
 * node scripts/probe-tiktok.cjs
 */
const KEY =
  process.env.RAPIDAPI_KEY_TIKTOK ||
  process.env.RAPIDAPI_KEY ||
  "1524bbd52bmshdcc7cd38ee91f7dp16d81ejsnea752be3b570"
const HOST =
  process.env.RAPIDAPI_TIKTOK_HOST ||
  "tiktok-api-fast-reliable-data-scraper.p.rapidapi.com"

async function hit(path) {
  const url = `https://${HOST}${path}`
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "x-rapidapi-key": KEY,
        "x-rapidapi-host": HOST,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(30_000),
    })
    const t = await res.text()
    console.log(
      "GET",
      path.slice(0, 70).padEnd(70),
      "HTTP",
      res.status,
      t.slice(0, 200).replace(/\s+/g, " "),
    )
    return { status: res.status, ok: res.ok, text: t }
  } catch (e) {
    console.log("ERR", path, e.message)
    return { status: 0, ok: false, text: e.message }
  }
}

;(async () => {
  console.log("host", HOST, "key_len", KEY.length)
  const paths = [
    "/user/khaby.lame/feed",
    "/user/khaby.lame",
    "/user/info?username=khaby.lame",
    "/user/feed?username=khaby.lame",
    "/search?query=Santa%20Catarina",
    "/search/video?keywords=Florianopolis",
  ]
  let any200 = false
  for (const p of paths) {
    const r = await hit(p)
    if (r.status === 200) any200 = true
  }
  console.log("ANY_200", any200)
  process.exit(any200 ? 0 : 2)
})()
