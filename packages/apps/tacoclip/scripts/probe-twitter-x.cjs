/**
 * Probe twitter-x.p.rapidapi.com
 * node scripts/probe-twitter-x.cjs
 */
const KEY =
  process.env.RAPIDAPI_KEY_TWITTER ||
  process.env.RAPIDAPI_KEY ||
  "1524bbd52bmshdcc7cd38ee91f7dp16d81ejsnea752be3b570"
const HOST = process.env.RAPIDAPI_TWITTER_X_HOST || "twitter-x.p.rapidapi.com"

async function hit(path, opts = {}) {
  const url = `https://${HOST}${path}`
  try {
    const res = await fetch(url, {
      method: opts.method || "GET",
      headers: {
        "x-rapidapi-key": KEY,
        "x-rapidapi-host": HOST,
        "Content-Type": "application/json",
        ...(opts.body ? {} : {}),
      },
      body: opts.body,
      signal: AbortSignal.timeout(25_000),
    })
    const t = await res.text()
    console.log(
      (opts.method || "GET").padEnd(4),
      path.slice(0, 70).padEnd(70),
      "HTTP",
      res.status,
      t.slice(0, 180).replace(/\s+/g, " "),
    )
    return { status: res.status, ok: res.ok, text: t }
  } catch (e) {
    console.log("ERR ", path, e.message)
    return { status: 0, ok: false, text: e.message }
  }
}

;(async () => {
  console.log("host", HOST, "key_len", KEY.length)
  const paths = [
    "/user/tweetsandreplies?user_id=44196397&limit=5",
    "/user/tweets?user_id=44196397&limit=5",
    "/user/details?user_id=44196397",
    "/user/by-username?username=elonmusk",
    "/search?query=Santa%20Catarina&limit=5",
    "/search/latest?query=Florianopolis&limit=5",
    "/tweet/search?query=test&limit=5",
  ]
  let any200 = false
  for (const p of paths) {
    const r = await hit(p)
    if (r.status === 200) any200 = true
  }
  console.log("ANY_200", any200)
  process.exit(any200 ? 0 : 2)
})()
