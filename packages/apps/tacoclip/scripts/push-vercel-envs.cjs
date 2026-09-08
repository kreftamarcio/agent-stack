/**
 * Push critical production envs from .env.local to linked Vercel project.
 * node scripts/push-vercel-envs.cjs
 */
const fs = require("fs")
const { execSync } = require("child_process")

const t = fs.readFileSync(".env.local", "utf8")
const map = {}
for (const line of t.split(/\r?\n/)) {
  if (!line || line.trim().startsWith("#") || !line.includes("=")) continue
  const i = line.indexOf("=")
  let k = line.slice(0, i).trim()
  let v = line.slice(i + 1).trim()
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    v = v.slice(1, -1)
  }
  map[k] = v
}

// Production truth
map.DRIVE_ENABLED = "true"
map.DRIVE_STRICT_MODE = "true"
map.DRIVE_ALLOWED_EMAILS =
  map.DRIVE_ALLOWED_EMAILS || "tacoassessoria@gmail.com"
map.DRIVE_FULL_ACCESS = map.DRIVE_FULL_ACCESS || "false"
map.GOOGLE_GMAIL_ENABLED = map.GOOGLE_GMAIL_ENABLED || "false"
map.BETTER_AUTH_URL = "https://tacoclip1.vercel.app"
map.GOOGLE_DRIVE_REDIRECT_URI =
  "https://tacoclip1.vercel.app/api/drive/callback"
map.AUTH_MAX_USERS = map.AUTH_MAX_USERS || "2"

const keys = [
  "DATABASE_URL",
  "BETTER_AUTH_SECRET",
  "BETTER_AUTH_URL",
  "CRON_SECRET",
  "GROQ_API_KEY",
  "GROQ_API_KEY_2",
  "RAPIDAPI_KEY",
  "RAPIDAPI_KEY_BACKUP",
  "RAPIDAPI_KEY_TWITTER",
  "RAPIDAPI_KEY_INSTAGRAM",
  "RAPIDAPI_KEY_TIKTOK",
  "RAPIDAPI_KEY_THREADS",
  "RAPIDAPI_TWITTER_HOST",
  "RAPIDAPI_TWITTER_X_HOST",
  "RAPIDAPI_IG_STATS_HOST",
  "RAPIDAPI_TIKTOK_HOST",
  "RAPIDAPI_THREADS_HOST",
  "RAPIDAPI_IG_HOST",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_DRIVE_REDIRECT_URI",
  "DRIVE_ENABLED",
  "DRIVE_STRICT_MODE",
  "DRIVE_ALLOWED_EMAILS",
  "DRIVE_FULL_ACCESS",
  "GOOGLE_GMAIL_ENABLED",
  "AUTH_MAX_USERS",
  "AUTH_SIGNUP_DISABLED",
  "AUTH_SESSION_DAYS",
  "UPSTASH_VECTOR_REST_URL",
  "UPSTASH_VECTOR_REST_TOKEN",
]

let ok = 0
let fail = 0
for (const k of keys) {
  const v = map[k]
  if (!v) {
    console.log("skip", k)
    continue
  }
  try {
    execSync(`npx vercel env add ${k} production --force`, {
      input: v,
      stdio: ["pipe", "pipe", "pipe"],
    })
    ok++
    console.log("ok", k)
  } catch {
    fail++
    console.log("fail", k)
  }
}
console.log("done ok=" + ok + " fail=" + fail)
