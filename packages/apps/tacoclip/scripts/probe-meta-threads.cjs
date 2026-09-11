/**
 * Probe meta-threads.p.rapidapi.com
 * node scripts/probe-meta-threads.cjs
 */
const KEY =
  process.env.RAPIDAPI_KEY_THREADS ||
  process.env.RAPIDAPI_KEY ||
  "1524bbd52bmshdcc7cd38ee91f7dp16d81ejsnea752be3b570"
const HOST = process.env.RAPIDAPI_THREADS_HOST || "meta-threads.p.rapidapi.com"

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
      path.slice(0, 75).padEnd(75),
      "HTTP",
      res.status,
      t.slice(0, 200).replace(/\s+/g, " "),
    )
    return { status: res.status, ok: res.ok }
  } catch (e) {
    console.log("ERR", path, e.message)
    return { status: 0, ok: false }
  }
}

;(async () => {
  console.log("host", HOST, "key_len", KEY.length)
  const paths = [
    "/v1/user/details-by-username/?username=zuck",
    "/v1/user/details-by-username?username=zuck",
    "/v1/user/threads/?username=zuck",
    "/v1/user/threads?username=zuck",
    "/v1/post/search?query=Santa%20Catarina",
    "/v1/search?query=Florianopolis",
  ]
  let any200 = false
  for (const p of paths) {
    const r = await hit(p)
    if (r.status === 200) any200 = true
  }
  console.log("ANY_200", any200)
  process.exit(any200 ? 0 : 2)
})()
