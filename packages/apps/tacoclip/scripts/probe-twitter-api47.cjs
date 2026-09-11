/**
 * Probe twitter-api47 RapidAPI
 * node scripts/probe-twitter-api47.cjs
 */
const KEY =
  process.env.RAPIDAPI_KEY_TWITTER ||
  process.env.RAPIDAPI_KEY ||
  "1524bbd52bmshdcc7cd38ee91f7dp16d81ejsnea752be3b570"
const HOST =
  process.env.RAPIDAPI_TWITTER_HOST || "twitter-api47.p.rapidapi.com"

async function hit(path, opts = {}) {
  const url = `https://${HOST}${path}`
  try {
    const res = await fetch(url, {
      method: opts.method || "GET",
      headers: {
        "x-rapidapi-key": KEY,
        "x-rapidapi-host": HOST,
        ...(opts.body ? { "Content-Type": "application/json" } : {}),
      },
      body: opts.body,
      signal: AbortSignal.timeout(25_000),
    })
    const t = await res.text()
    console.log(
      (opts.method || "GET").padEnd(4),
      path.slice(0, 60).padEnd(60),
      "HTTP",
      res.status,
      t.slice(0, 160).replace(/\s+/g, " "),
    )
    return { status: res.status, ok: res.ok, text: t }
  } catch (e) {
    console.log("ERR ", path, e.message)
    return { status: 0, ok: false, text: e.message }
  }
}

;(async () => {
  console.log("host", HOST, "key_len", KEY.length, "key_prefix", KEY.slice(0, 8))
  const paths = [
    "/v2/user/by-username?username=NASA",
    "/v3/user/by-username?username=NASA",
    "/user/by-username?username=NASA",
    "/v2/search?query=Florianopolis&count=3",
    "/v3/search?query=Florianopolis&type=Latest&count=3",
    "/search?query=Florianopolis&count=3",
    "/v2/tweets/search?query=test",
    "/twitter/user?username=NASA",
  ]
  let anyOk = false
  for (const p of paths) {
    const r = await hit(p)
    if (r.ok || (r.status > 0 && r.status < 500 && r.status !== 404)) {
      if (r.status === 200) anyOk = true
    }
  }
  // authenticated write endpoint (needs real twitter authToken)
  await hit("/v3/list/create?listId=1433448123142115329", {
    method: "POST",
    body: JSON.stringify({
      authToken: "probe",
      name: "Market Watch",
      description: "Accounts to monitor",
      isPrivate: true,
    }),
  })
  console.log("ANY_200", anyOk)
  process.exit(anyOk ? 0 : 2)
})()
